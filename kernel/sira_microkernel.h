// SPDX-License-Identifier: Apache-2.0
// sira_microkernel.h — SiraCore™ Clean-Room Sovereign Microkernel Foundation (C23 / ARM64 + x86_64)
// Architecture:
//   1. EEVDF + Hard-Realtime UI-First Preemptive Scheduler (compositor & input <100us dispatch)
//   2. Capability-Based Zero-Copy Ring-Buffer IPC (unforgeable 64-bit capability tokens + rights bitmask)
//   3. Hierarchical Buddy + Fixed-Slab Page Frame Allocator with Per-Domain Memory Quotas
//   4. Zero-Trust Syscall & Domain Isolation Gate (strict least-privilege enforcement)

#ifndef SIRA_MICROKERNEL_H
#define SIRA_MICROKERNEL_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define SIRA_KERNEL_VERSION "10.0.0-sovereign-zkp-immune"
#define SIRA_MAX_DOMAINS 64
#define SIRA_MAX_TASKS 256
#define SIRA_MAX_CAPS 512
#define SIRA_MAX_CHANNELS 64
#define SIRA_IPC_RING_SLOTS 32
#define SIRA_IPC_MSG_MAX 256
#define SIRA_PAGE_SIZE 4096u
#define SIRA_MAX_PAGES 4096u

typedef enum {
  SIRA_PRIO_RT_UI = 0,       // Compositor, Input, 5.3ms Audio DSP (hard preemption)
  SIRA_PRIO_INTERACTIVE = 1, // Active foreground App / SiraEngine Browser
  SIRA_PRIO_AI_INFER = 2,    // SiraNeurald / Geo-Intel / SiraChronos
  SIRA_PRIO_BACKGROUND = 3,  // Indexing, OTA, Sync, Telemetry
} sira_prio_t;

typedef enum {
  SIRA_TASK_FREE = 0,
  SIRA_TASK_READY = 1,
  SIRA_TASK_RUNNING = 2,
  SIRA_TASK_BLOCKED = 3,
  SIRA_TASK_CRYO = 4,
} sira_task_state_t;

// Unforgeable capability rights mask
#define SIRA_RIGHT_IPC_SEND (1u << 0)
#define SIRA_RIGHT_IPC_RECV (1u << 1)
#define SIRA_RIGHT_MEM_ALLOC (1u << 2)
#define SIRA_RIGHT_GPU_SUBMIT (1u << 3)
#define SIRA_RIGHT_AUDIO_RT (1u << 4)
#define SIRA_RIGHT_NET_CLIENT (1u << 5)
#define SIRA_RIGHT_AI_ENGINE (1u << 6)
#define SIRA_RIGHT_SQOV_ZKP (1u << 7)
#define SIRA_RIGHT_ADMIN (1u << 31)

// SQOV-Compute Ring-0/IPC Zero-Knowledge Additive Pedersen Commitment over Mersenne prime P = 2^61 - 1
#define SIRA_SQOV_PRIME 2305843009213693951ULL
#define SIRA_SQOV_GEN_G 5ULL
#define SIRA_SQOV_GEN_H 7ULL

typedef struct {
  uint64_t commitment;
  uint64_t blinding_nonce;
  uint32_t domain_id;
  bool verified;
} sira_sqov_commit_t;

typedef struct {
  uint32_t domain_id;
  char name[32];
  uint32_t rights_mask;
  uint32_t page_quota;
  uint32_t pages_used;
  bool active;
  bool quarantined;
} sira_domain_t;

typedef struct {
  uint32_t task_id;
  uint32_t domain_id;
  char name[32];
  sira_prio_t prio;
  sira_task_state_t state;
  uint64_t vruntime_ns;
  uint64_t deadline_ns;
  uint64_t total_runtime_ns;
  uint32_t preemptions;
} sira_task_t;

typedef struct {
  uint64_t token;
  uint32_t owner_domain_id;
  uint32_t target_channel_id;
  uint32_t rights;
  bool valid;
} sira_cap_t;

typedef struct {
  uint32_t sender_domain_id;
  uint32_t len;
  uint64_t timestamp_ns;
  uint8_t payload[SIRA_IPC_MSG_MAX];
} sira_ipc_msg_t;

typedef struct {
  uint32_t channel_id;
  uint32_t head;
  uint32_t tail;
  uint32_t count;
  uint64_t total_sent;
  uint64_t total_dropped;
  bool active;
  sira_ipc_msg_t slots[SIRA_IPC_RING_SLOTS];
} sira_ipc_channel_t;

typedef struct {
  uint64_t monotonic_ns;
  uint64_t rng_state;
  uint32_t active_task_idx;
  uint32_t total_pages;
  uint32_t free_pages;
  uint64_t context_switches;
  uint64_t capability_denials;
  uint64_t immune_bounds_blocks;
  uint64_t sqov_zkp_verifications;
  uint8_t page_bitmap[SIRA_MAX_PAGES / 8];
  uint16_t page_owner[SIRA_MAX_PAGES];
  sira_domain_t domains[SIRA_MAX_DOMAINS];
  sira_task_t tasks[SIRA_MAX_TASKS];
  sira_cap_t caps[SIRA_MAX_CAPS];
  sira_ipc_channel_t channels[SIRA_MAX_CHANNELS];
} sira_kernel_t;

void sira_kernel_init(sira_kernel_t* k, uint32_t total_pages, uint64_t entropy_seed);
int32_t sira_domain_create(sira_kernel_t* k, const char* name, uint32_t rights, uint32_t page_quota);
int32_t sira_task_spawn(sira_kernel_t* k, uint32_t domain_id, const char* name, sira_prio_t prio);
int32_t sira_sched_pick_next(sira_kernel_t* k, uint64_t elapsed_ns);
int32_t sira_ipc_channel_create(sira_kernel_t* k);
uint64_t sira_cap_mint(sira_kernel_t* k, uint32_t domain_id, uint32_t channel_id, uint32_t rights);
int sira_ipc_send(sira_kernel_t* k, uint32_t caller_domain, uint64_t cap_token, const void* data, uint32_t len);
int sira_ipc_recv(sira_kernel_t* k, uint32_t caller_domain, uint64_t cap_token, sira_ipc_msg_t* out_msg);
int32_t sira_pages_alloc(sira_kernel_t* k, uint32_t domain_id, uint32_t count);
int sira_pages_free(sira_kernel_t* k, uint32_t domain_id, uint32_t start_page, uint32_t count);

// SQOV-Compute Native C17 Additive Homomorphic Pedersen Commitments (Zero Raw Decryption)
int sira_sqov_commit(sira_kernel_t* k, uint32_t domain_id, uint64_t secret_val, sira_sqov_commit_t* out_commit);
bool sira_sqov_verify_aggregate(sira_kernel_t* k, const sira_sqov_commit_t* commits, size_t count, uint64_t claimed_sum);

// Autonomous Immune Kernel Bounds-Check & Domain Quarantine Guard
bool sira_immune_verify_bounds(sira_kernel_t* k, uint32_t domain_id, uint64_t base_addr, uint64_t region_len, uint64_t access_offset, uint64_t access_len);
int sira_immune_quarantine_domain(sira_kernel_t* k, uint32_t domain_id);

#ifdef __cplusplus
}
#endif

#endif
