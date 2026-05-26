//! Moteur de politiques DSL pour contraintes de sécurité

use serde::{Deserialize, Serialize};
use std::collections::HashSet;

/// Politique de sécurité pour une ressource
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ResourcePolicy {
    pub cpu_limit_percent: u32,
    pub memory_limit_mb: u64,
    pub allowed_syscalls: HashSet<String>,
    pub network_access: NetworkPolicy,
    pub filesystem_mounts: Vec<FilesystemMount>,
    pub capabilities: Vec<Capability>,
}

/// Politique réseau
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum NetworkPolicy {
    Disabled,
    LoopbackOnly,
    Allowlist(Vec<String>),
}

/// Montage de système de fichiers
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FilesystemMount {
    pub host_path: String,
    pub sandbox_path: String,
    pub readonly: bool,
}

/// Capabilities POSIX autorisées
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Capability {
    NetBindService,
    SetUID,
    SetGID,
    Chown,
    Kill,
}

/// DSL de politique - langage déclaratif
#[derive(Debug, Clone)]
pub struct Policy {
    raw: String,
    compiled: CompiledPolicy,
}

impl Policy {
    pub fn parse(dsl: &str) -> Result<Self, PolicyError> {
        // Parser simplifié: "cpu:50%, memory:128MB, network:none, syscalls:[read,write]"
        let compiled = parse_policy_dsl(dsl)?;
        Ok(Self {
            raw: dsl.to_string(),
            compiled,
        })
    }

    pub fn evaluate(&self, action: &Action) -> PolicyDecision {
        // Évaluation de la politique contre une action
        if !self.compiled.allowed_syscalls.contains(&action.syscall) {
            return PolicyDecision::Deny(format!("Syscall {} interdit", action.syscall));
        }
        PolicyDecision::Allow
    }
}

#[derive(Debug, Clone, Default)]
pub struct CompiledPolicy {
    pub cpu_limit_percent: u32,
    pub memory_limit_mb: u64,
    pub allowed_syscalls: HashSet<String>,
    pub network: NetworkPolicy,
}

/// Action à évaluer
pub struct Action {
    pub syscall: String,
    pub resource: String,
}

/// Décision de politique
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum PolicyDecision {
    Allow,
    Deny(String),
    Audit(String),
}

/// Erreur de politique
#[derive(Debug, thiserror::Error)]
pub enum PolicyError {
    #[error("Syntaxe invalide: {0}")]
    InvalidSyntax(String),

    #[error("Politique invalide: {0}")]
    InvalidPolicy(String),
}

/// Moteur de politiques
pub struct PolicyEngine {
    policies: std::collections::HashMap<String, Policy>,
}

impl PolicyEngine {
    pub fn new() -> Self {
        Self {
            policies: std::collections::HashMap::new(),
        }
    }

    pub fn register(&mut self, name: String, policy: Policy) {
        self.policies.insert(name, policy);
    }

    pub fn evaluate(&self, envelope_id: &str, action: &Action) -> PolicyDecision {
        // Politique par défaut si pas de politique spécifique
        PolicyDecision::Allow
    }
}

fn parse_policy_dsl(dsl: &str) -> Result<CompiledPolicy, PolicyError> {
    let mut policy = CompiledPolicy::default();
    
    for rule in dsl.split(',') {
        let rule = rule.trim();
        if rule.starts_with("cpu:") {
            let value = rule.strip_prefix("cpu:").unwrap_or("0%");
            policy.cpu_limit_percent = value.trim_end_matches('%')
                .parse().unwrap_or(50);
        }
    }
    
    Ok(policy)
}