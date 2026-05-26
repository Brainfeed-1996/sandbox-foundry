package websocket

import (
	"encoding/json"
	"log"
	"net/http"

	"github.com/gorilla/websocket"
	"github.com/gin-gonic/gin"
)

// Client représente un client WebSocket connecté
type Client struct {
	hub  *Hub
	conn *websocket.Conn
	send chan []byte
}

// Hub gère les clients WebSocket
type Hub struct {
	clients    map[*Client]bool
	broadcast  chan []byte
	register   chan *Client
	unregister chan *Client
}

// Message WebSocket
type WSMessage struct {
	Type    string      `json:"type"`
	Payload interface{} `json:"payload"`
}

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // En production: vérifier l'origine
	},
}

// NewHub crée un nouveau hub WebSocket
func NewHub() *Hub {
	return &Hub{
		clients:    make(map[*Client]bool),
		broadcast:  make(chan []byte),
		register:   make(chan *Client),
		unregister: make(chan *Client),
	}
}

// Run gère les connexions WebSocket
func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			h.clients[client] = true
		case client := <-h.unregister:
			if _, ok := h.clients[client]; ok {
				delete(h.clients, client)
				close(client.send)
			}
		case message := <-h.broadcast:
			for client := range h.clients {
				select {
				case client.send <- message:
				default:
					close(client.send)
					delete(h.clients, client)
				}
			}
		}
	}
}

// Broadcast envoie un message à tous les clients
func (h *Hub) Broadcast(eventType string, payload interface{}) {
	msg := WSMessage{Type: eventType, Payload: payload}
	data, _ := json.Marshal(msg)
	h.broadcast <- data
}

// WritePump envoie les messages au client
func (c *Client) WritePump() {
	defer c.conn.Close()
	for {
		select {
		case message, ok := <-c.send:
			if !ok {
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}
			w, err := c.conn.NextWriter(websocket.TextMessage)
			if err != nil {
				return
			}
			w.Write(message)
			if err := w.Close(); err != nil {
				return
			}
		}
	}
}

// ReadPump reçoit les messages du client
func (c *Client) ReadPump() {
	defer c.conn.Close()
	c.conn.SetReadLimit(51200)
	for {
		_, _, err := c.conn.ReadMessage()
		if err != nil {
			c.hub.unregister <- c
			return
		}
	}
}

// WebSocket handler pour Gin
func HandleWebSocket(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Printf("Erreur upgrade WebSocket: %v", err)
		return
	}

	client := &Client{
		hub:  GetHub(),
		conn: conn,
		send: make(chan []byte, 256),
	}

	client.hub.register <- client

	go client.WritePump()
	go client.ReadPump()
}

var globalHub *Hub

func GetHub() *Hub {
	if globalHub == nil {
		globalHub = NewHub()
		go globalHub.Run()
	}
	return globalHub
}