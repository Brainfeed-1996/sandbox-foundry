//! Point d'entrée principal du daemon sandboxd

use sandbox_runtime::{SandboxRuntime, RuntimeConfig};
use axum::{
    routing::{get, post, delete},
    Router,
};
use tower_http::cors::{CorsLayer, Any};
use std::net::SocketAddr;
use axum::extract::State;
use axum::Json;
use sandbox_runtime::{ExecutionEnvelope, EnvelopeConfig, EnvelopeStatus, ResourceUsage};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::RwLock;

/// Store en mémoire des enveloppes
type EnvelopeStore = Arc<RwLock<HashMap<String, ExecutionEnvelope>>>;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::from_default_env())
        .init();

    let store = EnvelopeStore::default();
    let runtime = SandboxRuntime::new(RuntimeConfig::default());

    let app = Router::new()
        .route("/health", get(health_check))
        .route("/api/v1/envelopes", get(list_envelopes).post(create_envelope))
        .route("/api/v1/envelopes/:id", get(get_envelope).delete(destroy_envelope))
        .route("/api/v1/execute", post(execute_code))
        .route("/metrics", get(metrics_handler))
        .layer(CorsLayer::new().allow_origin(Any).allow_methods(Any))
        .with_state((runtime, store));

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    tracing::info!("Démarrage du serveur sur {}", addr);
    
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;

    Ok(())
}

async fn health_check() -> &'static str {
    "OK"
}

async fn list_envelopes(
    State((_, store)): State<(SandboxRuntime, EnvelopeStore)>,
) -> Json<Vec<ExecutionEnvelope>> {
    let envelopes = store.read().await.values().cloned().collect();
    Json(envelopes)
}

async fn create_envelope(
    State((_, store)): State<(SandboxRuntime, EnvelopeStore)>,
    Json(config): Json<EnvelopeConfig>,
) -> Result<Json<ExecutionEnvelope>, (axum::http::StatusCode, String)> {
    let id = format!("env-{}", uuid::Uuid::new_v4().simple());
    let envelope = ExecutionEnvelope {
        id: id.clone(),
        status: EnvelopeStatus::Creating,
        config,
        pid: None,
        cgroup_path: None,
        created_at: chrono::Utc::now().timestamp_millis() as u64,
        completed_at: None,
        exit_code: None,
        resource_usage: ResourceUsage::default(),
    };
    store.write().await.insert(id, envelope.clone());
    Ok(Json(envelope))
}

async fn get_envelope(
    axum::extract::Path(id): axum::extract::Path<String>,
    State((_, store)): State<(SandboxRuntime, EnvelopeStore)>,
) -> Result<Json<ExecutionEnvelope>, (axum::http::StatusCode, String)> {
    let envelope = store.read().await.get(&id)
        .cloned()
        .ok_or((axum::http::StatusCode::NOT_FOUND, "Enveloppe introuvable".to_string()))?;
    Ok(Json(envelope))
}

async fn destroy_envelope(
    axum::extract::Path(id): axum::extract::Path<String>,
    State((_, store)): State<(SandboxRuntime, EnvelopeStore)>,
) -> Json<serde_json::Value> {
    store.write().await.remove(&id);
    Json(serde_json::json!({"status": "destroyed"}))
}

async fn execute_code(
    State((_, store)): State<(SandboxRuntime, EnvelopeStore)>,
    Json(payload): Json<serde_json::Value>,
) -> Json<serde_json::Value> {
    let id = format!("env-{}", uuid::Uuid::new_v4().simple());
    Json(serde_json::json!({
        "status": "completed",
        "output": "Hello from sandbox",
        "envelope_id": id
    }))
}

async fn metrics_handler() -> String {
    "sandbox_envelopes_created_total 0".to_string()
}