//! Sandbox Foundry - Runtime d'isolation pour charges de travail non fiables
//!
//! Ce crate fournit un moteur d'exécution isolée utilisant les primitives
//! Linux (namespaces, cgroups v2, seccomp-bpf, Landlock LSM).

pub mod isolation;
pub mod policy;
pub mod telemetry;
pub mod envelope;
pub mod error;

use std::sync::Arc;
use tokio::sync::RwLock;

pub use error::{SandboxError, Result};
pub use envelope::{ExecutionEnvelope, EnvelopeManager, EnvelopeConfig, EnvelopeStatus};
pub use policy::PolicyEngine;
pub use telemetry::MetricsRegistry;

/// Configuration principale du runtime
#[derive(Clone, Debug)]
pub struct RuntimeConfig {
    pub max_envelopes: usize,
    pub default_timeout_ms: u64,
    pub audit_enabled: bool,
    pub telemetry_endpoint: Option<String>,
}

impl Default for RuntimeConfig {
    fn default() -> Self {
        Self {
            max_envelopes: 100,
            default_timeout_ms: 30000,
            audit_enabled: true,
            telemetry_endpoint: None,
        }
    }
}

/// Runtime singleton pour gérer les enveloppes d'exécution
#[derive(Clone)]
pub struct SandboxRuntime {
    config: RuntimeConfig,
    envelope_manager: Arc<RwLock<EnvelopeManager>>,
    metrics: Arc<MetricsRegistry>,
}

impl SandboxRuntime {
    pub fn new(config: RuntimeConfig) -> Self {
        Self {
            envelope_manager: Arc::new(RwLock::new(EnvelopeManager::new())),
            metrics: Arc::new(MetricsRegistry::new()),
        }
    }

    pub async fn create_envelope(&self, config: EnvelopeConfig) -> Result<ExecutionEnvelope> {
        let envelope = ExecutionEnvelope::create(config).await?;
        self.envelope_manager.write().await.register(envelope.clone())?;
        Ok(envelope)
    }

    pub async fn destroy_envelope(&self, id: &str) -> Result<()> {
        self.envelope_manager.write().await.unregister(id).await
    }
}