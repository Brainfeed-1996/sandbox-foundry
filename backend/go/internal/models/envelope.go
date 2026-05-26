package models

import "time"

// EnvelopeStatus représente l'état d'une enveloppe d'exécution
type EnvelopeStatus string

const (
	StatusCreating   EnvelopeStatus = "creating"
	StatusRunning    EnvelopeStatus = "running"
	StatusCompleted  EnvelopeStatus = "completed"
	StatusFailed     EnvelopeStatus = "failed"
	StatusDestroyed  EnvelopeStatus = "destroyed"
)

// EnvelopeConfig configuration d'une enveloppe d'exécution
type EnvelopeConfig struct {
	Command        []string `json:"command" binding:"required"`
	TimeoutMs      int64    `json:"timeout_ms" binding:"required,min=1,max=300000"`
	MemoryLimitMB  int64    `json:"memory_limit_mb" binding:"required,min=16,max=8192"`
	CPULimitPercent int     `json:"cpu_limit_percent" binding:"required,min=1,max=100"`
	RootfsPath     *string  `json:"rootfs_path,omitempty"`
	NetworkEnabled bool     `json:"network_enabled"`
	SeccompProfile *string `json:"seccomp_profile,omitempty"`
}

// ExecutionEnvelope représente une enveloppe d'exécution isolée
type ExecutionEnvelope struct {
	ID          string         `json:"id" db:"id"`
	Status      EnvelopeStatus `json:"status" db:"status"`
	Config      EnvelopeConfig `json:"config" db:"config"`
	PID         *int32         `json:"pid,omitempty" db:"pid"`
	CgroupPath  *string        `json:"cgroup_path,omitempty" db:"cgroup_path"`
	CreatedAt   time.Time      `json:"created_at" db:"created_at"`
	CompletedAt *time.Time     `json:"completed_at,omitempty" db:"completed_at"`
	ExitCode    *int32         `json:"exit_code,omitempty" db:"exit_code"`
	Stdout      *string        `json:"stdout,omitempty" db:"stdout"`
	Stderr      *string        `json:"stderr,omitempty" db:"stderr"`
}

// ResourceUsage mesure l'utilisation des ressources
type ResourceUsage struct {
	MemoryRSSKB  int64 `json:"memory_rss_kb"`
	MemoryVMSKB  int64 `json:"memory_vms_kb"`
	CPUTimeUS    int64 `json:"cpu_time_us"`
	IOReadBytes  int64 `json:"io_read_bytes"`
	IOWriteBytes int64 `json:"io_write_bytes"`
}

// AuditEvent événement d'audit de sécurité
type AuditEvent struct {
	ID        string    `json:"id"`
	Timestamp time.Time `json:"timestamp"`
	EnvelopeID string   `json:"envelope_id"`
	EventType string    `json:"event_type"`
	Syscall   *string   `json:"syscall,omitempty"`
	Resource  *string   `json:"resource,omitempty"`
	Success   bool      `json:"success"`
	Message   string    `json:"message"`
}