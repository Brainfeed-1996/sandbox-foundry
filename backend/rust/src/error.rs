//! Types d'erreurs communs pour le runtime Sandbox Foundry

use thiserror::Error;

/// Erreurs principales du runtime sandbox
#[derive(Error, Debug)]
pub enum SandboxError {
    #[error("Échec de création du namespace: {0}")]
    NamespaceCreation(String),

    #[error("Échec de configuration cgroup: {0}")]
    CgroupError(String),

    #[error("Syscall interdit par seccomp: {0}")]
    SeccompViolation(u64),

    #[error("Violation de politique: {0}")]
    PolicyViolation(String),

    #[error("Timeout dépassé après {0}ms")]
    TimeoutExceeded(u64),

    #[error("Mémoire insuffisante: {0}")]
    OutOfMemory(String),

    #[error("Échec du montage: {0}")]
    MountError(String),

    #[error("Processus introuvable: {0}")]
    ProcessNotFound(i32),

    #[error("Erreur système: {0}")]
    SystemError(String),

    #[error("Échec de la journalisation d'audit: {0}")]
    AuditError(String),

    #[error("Enveloppe introuvable: {0}")]
    EnvelopeNotFound(String),

    #[error("Limite de ressources dépassée: {0}")]
    ResourceLimit(String),

    #[error("Erreur de sérialisation: {0}")]
    Serialization(String),

    #[error("Erreur interne: {0}")]
    Internal(String),
}

pub type Result<T> = std::result::Result<T, SandboxError>;