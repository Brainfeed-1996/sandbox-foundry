package api

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/sandbox-foundry/sandbox-foundry/internal/models"
)

// EnvelopeStore stockage en mémoire des enveloppes
var EnvelopeStore = make(map[string]*models.ExecutionEnvelope)

// CreateEnvelope crée une nouvelle enveloppe d'exécution
// @Summary Crée une enveloppe d'exécution
// @Accept json
// @Produce json
// @Param envelope body models.EnvelopeConfig true "Configuration de l'enveloppe"
// @Success 201 {object} models.ExecutionEnvelope
// @Failure 400 {object} map[string]string
// @Router /api/v1/envelopes [post]
func CreateEnvelope(c *gin.Context) {
	var config models.EnvelopeConfig
	if err := c.ShouldBindJSON(&config); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	envelope := &models.ExecutionEnvelope{
		ID:        uuid.New().String(),
		Status:    "creating",
		Config:    config,
		CreatedAt: time.Now(),
	}

	EnvelopeStore[envelope.ID] = envelope

	// TODO: Appel au runtime Rust via gRPC/REST
	c.JSON(http.StatusCreated, envelope)
}

// ListEnvelopes liste toutes les enveloppes actives
// @Summary Liste les enveloppes
// @Produce json
// @Success 200 {array} models.ExecutionEnvelope
// @Router /api/v1/envelopes [get]
func ListEnvelopes(c *gin.Context) {
	envelopes := make([]models.ExecutionEnvelope, 0, len(EnvelopeStore))
	for _, env := range EnvelopeStore {
		envelopes = append(envelopes, *env)
	}
	c.JSON(http.StatusOK, envelopes)
}

// GetEnvelope récupère une enveloppe par ID
// @Summary Récupère une enveloppe
// @Produce json
// @Param id path string true "ID de l'enveloppe"
// @Success 200 {object} models.ExecutionEnvelope
// @Failure 404 {object} map[string]string
// @Router /api/v1/envelopes/{id} [get]
func GetEnvelope(c *gin.Context) {
	id := c.Param("id")
	envelope, exists := EnvelopeStore[id]
	if !exists {
		c.JSON(http.StatusNotFound, gin.H{"error": "Enveloppe introuvable"})
		return
	}
	c.JSON(http.StatusOK, envelope)
}

// DestroyEnvelope détruit une enveloppe
// @Summary Détruit une enveloppe
// @Produce json
// @Param id path string true "ID de l'enveloppe"
// @Success 200 {object} map[string]string
// @Router /api/v1/envelopes/{id} [delete]
func DestroyEnvelope(c *gin.Context) {
	id := c.Param("id")
	delete(EnvelopeStore, id)
	c.JSON(http.StatusOK, gin.H{"status": "destroyed"})
}

// ExecuteCode exécute du code dans une sandbox
// @Summary Exécute du code isolé
// @Accept json
// @Produce json
// @Param request body map[string]string true "Code à exécuter"
// @Success 200 {object} map[string]interface{}
// @Router /api/v1/execute [post]
func ExecuteCode(c *gin.Context) {
	var req struct {
		Language      string `json:"language" binding:"required,oneof=python javascript rust"`
		Code          string `json:"code" binding:"required"`
		TimeoutMs     int    `json:"timeout_ms"`
		MemoryLimitMb int    `json:"memory_limit_mb"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Simulation d'exécution - en production, appel au runtime Rust
	_ = req

	c.JSON(http.StatusOK, gin.H{
		"status":      "completed",
		"output":      "Hello from sandbox",
		"envelope_id": uuid.New().String(),
	})
}