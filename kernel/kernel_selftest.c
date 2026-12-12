// SPDX-License-Identifier: Apache-2.0
// kernel_selftest.c — SiraCore™ Sovereign Microkernel Verification & Performance Benchmark
#define _POSIX_C_SOURCE 200809L
#include "sira_microkernel.h"

#include <stdio.h>
#include <string.h>
#include <time.h>

static uint64_t now_ns(void) {
  struct timespec ts;
  clock_gettime(CLOCK_MONOTONIC, &ts);
  return (uint64_t)ts.tv_sec * 1000000000ULL + (uint64_t)ts.tv_nsec;
}

int main(void) {
  static sira_kernel_t k;
  uint64_t t0 = now_ns();
  sira_kernel_init(&k, 4096, 0xA1B2C3D4E5F60718ULL);

  int32_t d_wm = sira_domain_create(&k, "siraos-wm", SIRA_RIGHT_IPC_SEND | SIRA_RIGHT_IPC_RECV | SIRA_RIGHT_MEM_ALLOC | SIRA_RIGHT_GPU_SUBMIT | SIRA_RIGHT_SQOV_ZKP, 512);
  int32_t d_eng = sira_domain_create(&k, "sira-engine", SIRA_RIGHT_IPC_SEND | SIRA_RIGHT_IPC_RECV | SIRA_RIGHT_MEM_ALLOC | SIRA_RIGHT_NET_CLIENT | SIRA_RIGHT_AI_ENGINE | SIRA_RIGHT_SQOV_ZKP, 1024);
  int32_t d_app = sira_domain_create(&k, "untrusted-sdk", SIRA_RIGHT_IPC_SEND | SIRA_RIGHT_MEM_ALLOC, 64);
  int32_t d_exploit = sira_domain_create(&k, "sandbox-probe", SIRA_RIGHT_MEM_ALLOC, 32);

  int32_t t_bg = sira_task_spawn(&k, (uint32_t)d_app, "heavy-worker", SIRA_PRIO_BACKGROUND);
  int32_t t_eng = sira_task_spawn(&k, (uint32_t)d_eng, "siraengine-layout", SIRA_PRIO_INTERACTIVE);
  int32_t t_wm = sira_task_spawn(&k, (uint32_t)d_wm, "compositor-frame", SIRA_PRIO_RT_UI);
  (void)t_bg;
  (void)t_eng;

  // 1. Verify hard UI-latency preemption: RT_UI compositor MUST preempt background & interactive tasks
  int32_t picked = sira_sched_pick_next(&k, 100000);
  int sched_ok = (picked == t_wm);

  // 2. Verify Capability-IPC isolation: untrusted domain CANNOT hijack another domain's cap token
  int32_t ch = sira_ipc_channel_create(&k);
  uint64_t cap_send = sira_cap_mint(&k, (uint32_t)d_eng, (uint32_t)ch, SIRA_RIGHT_IPC_SEND);
  uint64_t cap_recv = sira_cap_mint(&k, (uint32_t)d_wm, (uint32_t)ch, SIRA_RIGHT_IPC_RECV);
  const char* msg = "FRAME_READY_3024x1898";
  int ipc_send_ok = (sira_ipc_send(&k, (uint32_t)d_eng, cap_send, msg, (uint32_t)strlen(msg) + 1) == 0);
  int ipc_forge_denied = (sira_ipc_send(&k, (uint32_t)d_app, cap_send, "FORGED", 7) == -1);
  sira_ipc_msg_t rx;
  int ipc_recv_ok = (sira_ipc_recv(&k, (uint32_t)d_wm, cap_recv, &rx) == 0 && strcmp((const char*)rx.payload, msg) == 0);

  // 3. Verify Per-Domain Memory Quota Enforcement + Cross-Domain Free Rejection
  int32_t pg = sira_pages_alloc(&k, (uint32_t)d_app, 32);
  int quota_enforced = (sira_pages_alloc(&k, (uint32_t)d_app, 40) == -2); // exceeds 64-page quota!
  int cross_free_denied = (sira_pages_free(&k, (uint32_t)d_eng, (uint32_t)pg, 32) == -2);
  int own_free_ok = (sira_pages_free(&k, (uint32_t)d_app, (uint32_t)pg, 32) == 0);

  // 4. Verify Native C17 SQOV-Compute Homomorphic Pedersen Commitments (Zero Raw Decryption)
  sira_sqov_commit_t c[2];
  int sqov_c1 = (sira_sqov_commit(&k, (uint32_t)d_wm, 125000ULL, &c[0]) == 0);
  int sqov_c2 = (sira_sqov_commit(&k, (uint32_t)d_eng, 340000ULL, &c[1]) == 0);
  int sqov_sum_ok = sira_sqov_verify_aggregate(&k, c, 2, 465000ULL) ? 1 : 0;
  int sqov_tamper_rejected = sira_sqov_verify_aggregate(&k, c, 2, 465001ULL) ? 0 : 1;
  int sqov_ok = sqov_c1 && sqov_c2 && sqov_sum_ok && sqov_tamper_rejected;

  // 5. Verify Autonomous Immune Bounds Guard & Domain Quarantine on OOB Exploit Attempt
  int bounds_valid_ok = sira_immune_verify_bounds(&k, (uint32_t)d_exploit, 0x100000ULL, 4096ULL, 128ULL, 256ULL) ? 1 : 0;
  int bounds_oob_blocked = sira_immune_verify_bounds(&k, (uint32_t)d_exploit, 0x100000ULL, 4096ULL, 4000ULL, 512ULL) ? 0 : 1;
  int immune_quarantined = k.domains[d_exploit - 1].quarantined ? 1 : 0;
  int immune_ok = bounds_valid_ok && bounds_oob_blocked && immune_quarantined;

  // 6. Micro-benchmark 10,000 IPC + Scheduler dispatch cycles
  uint64_t b0 = now_ns();
  for (int i = 0; i < 10000; ++i) {
    sira_ipc_send(&k, (uint32_t)d_eng, cap_send, msg, 16);
    sira_ipc_recv(&k, (uint32_t)d_wm, cap_recv, &rx);
    sira_sched_pick_next(&k, 1000);
  }
  double ipc_sched_ns = (double)(now_ns() - b0) / 10000.0;
  double total_ms = (double)(now_ns() - t0) / 1e6;

  int all_ok = sched_ok && ipc_send_ok && ipc_forge_denied && ipc_recv_ok && (pg >= 0) && quota_enforced && cross_free_denied && own_free_ok && sqov_ok && immune_ok;
  printf("{\"ok\":%s,\"kernelVersion\":\"%s\",\"schedRtPreemptOk\":%s,\"capIpcOk\":%s,\"capForgeDenied\":%s,\"memQuotaEnforced\":%s,\"crossDomainFreeDenied\":%s,\"sqovBlindComputeOk\":%s,\"immuneBoundsGuardOk\":%s,\"capDenialsRecorded\":%llu,\"immuneBoundsBlocks\":%llu,\"sqovVerifications\":%llu,\"avgIpcSchedNs\":%.1f,\"totalTestMs\":%.2f}\n",
         all_ok ? "true" : "false",
         SIRA_KERNEL_VERSION,
         sched_ok ? "true" : "false",
         (ipc_send_ok && ipc_recv_ok) ? "true" : "false",
         ipc_forge_denied ? "true" : "false",
         quota_enforced ? "true" : "false",
         cross_free_denied ? "true" : "false",
         sqov_ok ? "true" : "false",
         immune_ok ? "true" : "false",
         (unsigned long long)k.capability_denials,
         (unsigned long long)k.immune_bounds_blocks,
         (unsigned long long)k.sqov_zkp_verifications,
         ipc_sched_ns,
         total_ms);
  return all_ok ? 0 : 1;
}
