//! Modèle d'enveloppe d'exécution - noyau de Sandbox Foundry

use crate::{error::Result, SandboxError};
use serde::{Deserialize, Serialize};
use std::process::Command;
use std::time::Duration;
use uuid::Uuid;

/// État de l'enveloppe d'exécution
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
pub enum EnvelopeStatus {
    Creating,
    Running,
    Completed,
    Failed,
    Destroyed,
}

/// Configuration d'une enveloppe d'exécution
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnvelopeConfig {
    pub command: Vec<String>,
    pub timeout_ms: u64,
    pub memory_limit_mb: u64,
    pub cpu_limit_percent: u32,
    pub rootfs_path: Option<String>,
    pub network_enabled: bool,
    pub seccomp_profile: Option<String>,
}

impl Default for EnvelopeConfig {
    fn default() -> Self {
        Self {
            command: vec!["/bin/true".to_string()],
            timeout_ms: 30000,
            memory_limit_mb: 128,
            cpu_limit_percent: 50,
            rootfs_path: None,
            network_enabled: false,
            seccomp_profile: Some("default".to_string()),
        }
    }
}

/// Enveloppe d'exécution isolée
#[derive(Debug, Clone)]
pub struct ExecutionEnvelope {
    pub id: String,
    pub status: EnvelopeStatus,
    pub config: EnvelopeConfig,
    pub pid: Option<i32>,
    pub cgroup_path: Option<String>,
    pub created_at: u64,
    pub completed_at: Option<u64>,
    pub exit_code: Option<i32>,
    pub resource_usage: ResourceUsage,
}

impl ExecutionEnvelope {
    pub async fn create(config: EnvelopeConfig) -> Result<Self> {
        let id = format!("env-{}", Uuid::new_v4().simple());
        let envelope = Self {
            id,
            status: EnvelopeStatus::Creating,
            config,
            pid: None,
            cgroup_path: None,
            created_at: chrono::Utc::now().timestamp_millis() as u64,
            completed_at: None,
            exit_code: None,
            resource_usage: ResourceUsage::default(),
        };
        Ok(envelope)
    }

    pub async fn spawn(&mut self) -> Result<()> {
        self.status = EnvelopeStatus::Running;
        // L'implémentation concrète se trouve dans le module isolation
        crate::isolation::spawn_isolated_process(self).await
    }
}

/// Mesure d'utilisation des ressources
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct ResourceUsage {
    pub memory_rss_kb: u64,
    pub memory_vms_kb: u64,
    pub cpu_time_us: u64,
    pub io_read_bytes: u64,
    pub io_write_bytes: u64,
}

/// Gestionnaire d'enveloppes d'exécution
#[derive(Default)]
pub struct EnvelopeManager {
    envelopes: std::collections::HashMap<String, ExecutionEnvelope>,
}

impl EnvelopeManager {
    pub fn new() -> Self {
        Self {
            envelopes: std::collections::HashMap::new(),
        }
    }

    pub fn register(&mut self, envelope: ExecutionEnvelope) -> Result<()> {
        self.envelopes.insert(envelope.id.clone(), envelope);
        Ok(())
    }

    pub async fn unregister(&mut self, id: &str) -> Result<()> {
        if let Some(envelope) = self.envelopes.remove(id) {
            // Détruire la cgroup et les ressources associées
            if let Some(path) = envelope.cgroup_path {
                let _ = cgroups_rs::delete(&path);
            }
        }
        Ok(())
    }

    pub fn list(&self) -> Vec<&ExecutionEnvelope> {
        self.envelopes.values().collect()
    }

    pub fn get(&self, id: &str) -> Option<&ExecutionEnvelope> {
        self.envelopes.get(id)
    }
}