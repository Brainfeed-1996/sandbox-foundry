//! Télémétrie et métriques Prometheus pour le runtime

use prometheus::{IntCounter, IntGauge, Histogram, Registry, HistogramOpts};
use std::sync::Arc;

/// Registre de métriques global
pub struct MetricsRegistry {
    registry: Registry,
    envelopes_created: IntCounter,
    envelopes_destroyed: IntCounter,
    active_envelopes: IntGauge,
    execution_time: Histogram,
    memory_usage: Histogram,
    policy_violations: IntCounter,
}

impl MetricsRegistry {
    pub fn new() -> Self {
        let registry = Registry::new();
        
        let envelopes_created = IntCounter::new("sandbox_envelopes_created_total", "Nombre total d'enveloppes créées")
            .expect("métrique invalide");
        
        let envelopes_destroyed = IntCounter::new("sandbox_envelopes_destroyed_total", "Nombre total d'enveloppes détruites")
            .expect("métrique invalide");
        
        let active_envelopes = IntGauge::new("sandbox_active_envelopes", "Nombre d'enveloppes actives")
            .expect("métrique invalide");
        
        let execution_time = Histogram::with_opts(HistogramOpts::new("sandbox_execution_seconds", "Durée d'exécution"))
            .expect("métique invalide");
        
        let memory_usage = Histogram::with_opts(HistogramOpts::new("sandbox_memory_bytes", "Utilisation mémoire"))
            .expect("métrique invalide");
        
        let policy_violations = IntCounter::new("sandbox_policy_violations_total", "Violations de politique")
            .expect("métrique invalide");

        registry.register(Box::new(envelopes_created.clone())).unwrap();
        registry.register(Box::new(envelopes_destroyed.clone())).unwrap();
        registry.register(Box::new(active_envelopes.clone())).unwrap();
        registry.register(Box::new(execution_time.clone())).unwrap();
        registry.register(Box::new(memory_usage.clone())).unwrap();
        registry.register(Box::new(policy_violations.clone())).unwrap();

        Self {
            registry,
            envelopes_created,
            envelopes_destroyed,
            active_envelopes,
            execution_time,
            memory_usage,
            policy_violations,
        }
    }

    pub fn record_envelope_created(&self) {
        self.envelopes_created.inc();
        self.active_envelopes.inc();
    }

    pub fn record_envelope_destroyed(&self) {
        self.envelopes_destroyed.inc();
        self.active_envelopes.dec();
    }

    pub fn record_execution_time(&self, seconds: f64) {
        self.execution_time.observe(seconds);
    }

    pub fn get_registry(&self) -> &Registry {
        &self.registry
    }
}