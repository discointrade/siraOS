// SPDX-License-Identifier: Apache-2.0
// sira_microkernel.c — SiraCore™ Clean-Room Sovereign Microkernel Core (Zero External Dependencies)

#include "sira_microkernel.h"

#include <string.h>

static uint64_t sira_xorshift64(uint64_t* s) {
  uint64_t x = *s ? *s : 0x9E3779B97F4A7C15ULL;
  x ^= x << 13;
  x ^= x >> 7;
  x ^= x << 17;
  *s = x;
  return x;
}

static void copy_name(char dst[32], const char* src) {
  if (!src) {
    dst[0] = '\0';
    return;
  }
  size_t i = 0;
  for (; i < 31 && src[i]; ++i) dst[i] = src[i];
  dst[i] = '\0';
}

static uint64_t prio_slice_ns(sira_prio_t p) {
  switch (p) {
    case SIRA_PRIO_RT_UI: return 500000ULL;       // 0.5 ms ultra-tight UI/Audio quantum
    case SIRA_PRIO_INTERACTIVE: return 2000000ULL; // 2.0 ms foreground app quantum
    case SIRA_PRIO_AI_INFER: return 4000000ULL;    // 4.0 ms AI inference quantum
    default: return 8000000ULL;                    // 8.0 ms background quantum
  }
}

void sira_kernel_init(sira_kernel_t* k, uint32_t total_pages, uint64_t entropy_seed) {
  memset(k, 0, sizeof(*k));
  if (total_pages == 0 || total_pages > SIRA_MAX_PAGES) total_pages = SIRA_MAX_PAGES;
  k->total_pages = total_pages;
  k->free_pages = total_pages;
  k->rng_state = entropy_seed ^ 0x51A05990CAFEBABEULL;
  k->active_task_idx = UINT32_MAX;
}

int32_t sira_domain_create(sira_kernel_t* k, const char* name, uint32_t rights, uint32_t page_quota) {
  for (uint32_t i = 0; i < SIRA_MAX_DOMAINS; ++i) {
    if (!k->domains[i].active) {
      k->domains[i].domain_id = i + 1;
      copy_name(k->domains[i].name, name);
      k->domains[i].rights_mask = rights;
      k->domains[i].page_quota = page_quota;
      k->domains[i].pages_used = 0;
      k->domains[i].active = true;
      return (int32_t)(i + 1);
    }
  }
  return -1;
}

int32_t sira_task_spawn(sira_kernel_t* k, uint32_t domain_id, const char* name, sira_prio_t prio) {
  if (domain_id == 0 || domain_id > SIRA_MAX_DOMAINS || !k->domains[domain_id - 1].active) return -1;
  for (uint32_t i = 0; i < SIRA_MAX_TASKS; ++i) {
    if (k->tasks[i].state == SIRA_TASK_FREE) {
      k->tasks[i].task_id = i + 1;
      k->tasks[i].domain_id = domain_id;
      copy_name(k->tasks[i].name, name);
      k->tasks[i].prio = prio;
      k->tasks[i].state = SIRA_TASK_READY;
      k->tasks[i].vruntime_ns = k->monotonic_ns;
      k->tasks[i].deadline_ns = k->monotonic_ns + prio_slice_ns(prio);
      k->tasks[i].total_runtime_ns = 0;
      k->tasks[i].preemptions = 0;
      return (int32_t)(i + 1);
    }
  }
  return -1;
}

// Strict UI-Latency-First EEVDF Preemptive Scheduler:
// Highest priority tier (RT_UI > INTERACTIVE > AI_INFER > BACKGROUND) ALWAYS preempts lower tiers;
// within the same tier, earliest virtual deadline (EEVDF) runs next for zero starvation!
int32_t sira_sched_pick_next(sira_kernel_t* k, uint64_t elapsed_ns) {
  k->monotonic_ns += elapsed_ns;
  if (k->active_task_idx < SIRA_MAX_TASKS && k->tasks[k->active_task_idx].state == SIRA_TASK_RUNNING) {
    sira_task_t* cur = &k->tasks[k->active_task_idx];
    cur->total_runtime_ns += elapsed_ns;
    cur->vruntime_ns += elapsed_ns * (1u + (uint32_t)cur->prio);
    cur->deadline_ns = cur->vruntime_ns + prio_slice_ns(cur->prio);
    cur->state = SIRA_TASK_READY;
  }

  uint32_t best_idx = UINT32_MAX;
  for (uint32_t i = 0; i < SIRA_MAX_TASKS; ++i) {
    if (k->tasks[i].state != SIRA_TASK_READY) continue;
    if (best_idx == UINT32_MAX) {
      best_idx = i;
      continue;
    }
    const sira_task_t* cand = &k->tasks[i];
    const sira_task_t* best = &k->tasks[best_idx];
    if (cand->prio < best->prio || (cand->prio == best->prio && cand->deadline_ns < best->deadline_ns)) {
      best_idx = i;
    }
  }

  if (best_idx == UINT32_MAX) {
    k->active_task_idx = UINT32_MAX;
    return -1;
  }
  if (k->active_task_idx != best_idx) {
    if (k->active_task_idx < SIRA_MAX_TASKS) k->tasks[k->active_task_idx].preemptions++;
    k->context_switches++;
    k->active_task_idx = best_idx;
  }
  k->tasks[best_idx].state = SIRA_TASK_RUNNING;
  return (int32_t)k->tasks[best_idx].task_id;
}

int32_t sira_ipc_channel_create(sira_kernel_t* k) {
  for (uint32_t i = 0; i < SIRA_MAX_CHANNELS; ++i) {
    if (!k->channels[i].active) {
      memset(&k->channels[i], 0, sizeof(k->channels[i]));
      k->channels[i].channel_id = i + 1;
      k->channels[i].active = true;
      return (int32_t)(i + 1);
    }
  }
  return -1;
}

uint64_t sira_cap_mint(sira_kernel_t* k, uint32_t domain_id, uint32_t channel_id, uint32_t rights) {
  if (domain_id == 0 || domain_id > SIRA_MAX_DOMAINS || !k->domains[domain_id - 1].active) return 0;
  if (channel_id == 0 || channel_id > SIRA_MAX_CHANNELS || !k->channels[channel_id - 1].active) return 0;
  // Capability attenuation: minted rights can NEVER exceed domain's granted rights!
  uint32_t effective_rights = rights & k->domains[domain_id - 1].rights_mask;
  for (uint32_t i = 0; i < SIRA_MAX_CAPS; ++i) {
    if (!k->caps[i].valid) {
      uint64_t tok = sira_xorshift64(&k->rng_state) | 1ULL;
      k->caps[i].token = tok;
      k->caps[i].owner_domain_id = domain_id;
      k->caps[i].target_channel_id = channel_id;
      k->caps[i].rights = effective_rights;
      k->caps[i].valid = true;
      return tok;
    }
  }
  return 0;
}

static sira_cap_t* lookup_cap(sira_kernel_t* k, uint32_t caller_domain, uint64_t token, uint32_t req_right) {
  for (uint32_t i = 0; i < SIRA_MAX_CAPS; ++i) {
    if (k->caps[i].valid && k->caps[i].token == token) {
      if (k->caps[i].owner_domain_id != caller_domain || (k->caps[i].rights & req_right) != req_right) {
        k->capability_denials++;
        return NULL;
      }
      return &k->caps[i];
    }
  }
  k->capability_denials++;
  return NULL;
}

int sira_ipc_send(sira_kernel_t* k, uint32_t caller_domain, uint64_t cap_token, const void* data, uint32_t len) {
  if (len > SIRA_IPC_MSG_MAX) return -2;
  sira_cap_t* cap = lookup_cap(k, caller_domain, cap_token, SIRA_RIGHT_IPC_SEND);
  if (!cap) return -1;
  sira_ipc_channel_t* ch = &k->channels[cap->target_channel_id - 1];
  if (!ch->active) return -3;
  if (ch->count >= SIRA_IPC_RING_SLOTS) {
    ch->total_dropped++;
    return -4;
  }
  sira_ipc_msg_t* slot = &ch->slots[ch->tail];
  slot->sender_domain_id = caller_domain;
  slot->len = len;
  slot->timestamp_ns = k->monotonic_ns;
  if (len > 0 && data) memcpy(slot->payload, data, len);
  ch->tail = (ch->tail + 1u) % SIRA_IPC_RING_SLOTS;
  ch->count++;
  ch->total_sent++;
  return 0;
}

int sira_ipc_recv(sira_kernel_t* k, uint32_t caller_domain, uint64_t cap_token, sira_ipc_msg_t* out_msg) {
  if (!out_msg) return -2;
  sira_cap_t* cap = lookup_cap(k, caller_domain, cap_token, SIRA_RIGHT_IPC_RECV);
  if (!cap) return -1;
  sira_ipc_channel_t* ch = &k->channels[cap->target_channel_id - 1];
  if (!ch->active || ch->count == 0) return -3;
  *out_msg = ch->slots[ch->head];
  ch->head = (ch->head + 1u) % SIRA_IPC_RING_SLOTS;
  ch->count--;
  return 0;
}

static bool page_is_used(const sira_kernel_t* k, uint32_t p) {
  return (k->page_bitmap[p >> 3] & (uint8_t)(1u << (p & 7u))) != 0;
}

static void page_set_used(sira_kernel_t* k, uint32_t p, bool used, uint16_t owner) {
  if (used) {
    k->page_bitmap[p >> 3] |= (uint8_t)(1u << (p & 7u));
    k->page_owner[p] = owner;
  } else {
    k->page_bitmap[p >> 3] &= (uint8_t)~(1u << (p & 7u));
    k->page_owner[p] = 0;
  }
}

int32_t sira_pages_alloc(sira_kernel_t* k, uint32_t domain_id, uint32_t count) {
  if (count == 0 || domain_id == 0 || domain_id > SIRA_MAX_DOMAINS) return -1;
  sira_domain_t* dom = &k->domains[domain_id - 1];
  if (!dom->active || !(dom->rights_mask & SIRA_RIGHT_MEM_ALLOC)) {
    k->capability_denials++;
    return -1;
  }
  if (dom->pages_used + count > dom->page_quota || count > k->free_pages) return -2;

  uint32_t run = 0;
  for (uint32_t p = 0; p < k->total_pages; ++p) {
    if (!page_is_used(k, p)) {
      if (++run == count) {
        uint32_t start = p + 1u - count;
        for (uint32_t i = start; i < start + count; ++i) page_set_used(k, i, true, (uint16_t)domain_id);
        dom->pages_used += count;
        k->free_pages -= count;
        return (int32_t)start;
      }
    } else {
      run = 0;
    }
  }
  return -3;
}

int sira_pages_free(sira_kernel_t* k, uint32_t domain_id, uint32_t start_page, uint32_t count) {
  if (count == 0 || start_page + count > k->total_pages || domain_id == 0 || domain_id > SIRA_MAX_DOMAINS) return -1;
  sira_domain_t* dom = &k->domains[domain_id - 1];
  if (!dom->active) return -1;
  for (uint32_t i = start_page; i < start_page + count; ++i) {
    if (!page_is_used(k, i) || k->page_owner[i] != (uint16_t)domain_id) {
      k->capability_denials++;
      return -2;
    }
  }
  for (uint32_t i = start_page; i < start_page + count; ++i) page_set_used(k, i, false, 0);
  dom->pages_used -= count;
  k->free_pages += count;
  return 0;
}

static uint64_t sqov_mul_mod(uint64_t a, uint64_t b, uint64_t mod) {
  return (uint64_t)(((__uint128_t)(a % mod) * (__uint128_t)(b % mod)) % mod);
}

static uint64_t sqov_pow_mod(uint64_t base, uint64_t exp, uint64_t mod) {
  uint64_t result = 1ULL;
  uint64_t b = base % mod;
  while (exp > 0ULL) {
    if (exp & 1ULL) result = sqov_mul_mod(result, b, mod);
    b = sqov_mul_mod(b, b, mod);
    exp >>= 1;
  }
  return result;
}

int sira_sqov_commit(sira_kernel_t* k, uint32_t domain_id, uint64_t secret_val, sira_sqov_commit_t* out_commit) {
  if (!k || !out_commit || domain_id == 0 || domain_id > SIRA_MAX_DOMAINS) return -1;
  const sira_domain_t* dom = &k->domains[domain_id - 1];
  if (!dom->active || dom->quarantined || !(dom->rights_mask & SIRA_RIGHT_SQOV_ZKP)) {
    k->capability_denials++;
    return -1;
  }
  uint64_t r = (sira_xorshift64(&k->rng_state) % (SIRA_SQOV_PRIME - 2ULL)) + 1ULL;
  uint64_t gv = sqov_pow_mod(SIRA_SQOV_GEN_G, secret_val % (SIRA_SQOV_PRIME - 1ULL), SIRA_SQOV_PRIME);
  uint64_t hr = sqov_pow_mod(SIRA_SQOV_GEN_H, r, SIRA_SQOV_PRIME);
  out_commit->commitment = sqov_mul_mod(gv, hr, SIRA_SQOV_PRIME);
  out_commit->blinding_nonce = r;
  out_commit->domain_id = domain_id;
  out_commit->verified = true;
  return 0;
}

bool sira_sqov_verify_aggregate(sira_kernel_t* k, const sira_sqov_commit_t* commits, size_t count, uint64_t claimed_sum) {
  if (!k || !commits || count == 0) return false;
  uint64_t agg_c = 1ULL;
  uint64_t agg_r = 0ULL;
  const uint64_t order = SIRA_SQOV_PRIME - 1ULL;
  for (size_t i = 0; i < count; ++i) {
    if (!commits[i].verified) return false;
    agg_c = sqov_mul_mod(agg_c, commits[i].commitment, SIRA_SQOV_PRIME);
    agg_r = (uint64_t)(((__uint128_t)agg_r + (__uint128_t)(commits[i].blinding_nonce % order)) % order);
  }
  uint64_t expected_gv = sqov_pow_mod(SIRA_SQOV_GEN_G, claimed_sum % order, SIRA_SQOV_PRIME);
  uint64_t expected_hr = sqov_pow_mod(SIRA_SQOV_GEN_H, agg_r, SIRA_SQOV_PRIME);
  uint64_t rhs = sqov_mul_mod(expected_gv, expected_hr, SIRA_SQOV_PRIME);
  bool ok = (agg_c == rhs);
  if (ok) k->sqov_zkp_verifications++;
  return ok;
}

bool sira_immune_verify_bounds(sira_kernel_t* k, uint32_t domain_id, uint64_t base_addr, uint64_t region_len, uint64_t access_offset, uint64_t access_len) {
  if (!k || domain_id == 0 || domain_id > SIRA_MAX_DOMAINS) return false;
  sira_domain_t* dom = &k->domains[domain_id - 1];
  if (!dom->active || dom->quarantined) {
    k->immune_bounds_blocks++;
    return false;
  }
  // Overflow-safe bounds verification against integer wraparound & OOB memory write exploits
  if (access_len == 0 || access_offset > region_len || access_len > (region_len - access_offset) || (base_addr + region_len) < base_addr) {
    k->immune_bounds_blocks++;
    sira_immune_quarantine_domain(k, domain_id);
    return false;
  }
  return true;
}

int sira_immune_quarantine_domain(sira_kernel_t* k, uint32_t domain_id) {
  if (!k || domain_id == 0 || domain_id > SIRA_MAX_DOMAINS || !k->domains[domain_id - 1].active) return -1;
  k->domains[domain_id - 1].quarantined = true;
  // Immediately freeze all tasks & revoke all capabilities belonging to quarantined domain
  for (uint32_t i = 0; i < SIRA_MAX_TASKS; ++i) {
    if (k->tasks[i].domain_id == domain_id && k->tasks[i].state != SIRA_TASK_FREE) {
      k->tasks[i].state = SIRA_TASK_CRYO;
    }
  }
  for (uint32_t i = 0; i < SIRA_MAX_CAPS; ++i) {
    if (k->caps[i].valid && k->caps[i].owner_domain_id == domain_id) {
      k->caps[i].valid = false;
    }
  }
  return 0;
}
