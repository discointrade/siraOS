#pragma once
// SPDX-License-Identifier: Apache-2.0
// libSiraIntentSchema (C++20 Header-Only) — Strict Capability-Bound UI-DAG Schema Validator
// for siraOS Intent-Synthesized Dynamic Interface Engine (siraos-jit-host).
// Ensures local LLMs compose strictly pre-audited native GTK4/Cairo widget primitives
// with zero arbitrary code execution and scoped SiraCore 64-bit capability tokens.

#include <cstdint>
#include <ctime>
#include <set>
#include <string>
#include <vector>

#include <nlohmann/json.hpp>

namespace siraos::jit {

inline const std::set<std::string>& allowed_primitives() {
  static const std::set<std::string> kAllowed = {
      "HeaderBanner",
      "MetricCardGrid",
      "DataGrid",
      "TimeSeriesPlot",
      "MarkdownBrief",
      "RealityPlanSteps",
      "ChronosSimulateBar",
      "ApprovalGate",
  };
  return kAllowed;
}

struct CapabilityLease {
  std::string token_hex;
  std::vector<std::string> scopes;
  int64_t issued_at{0};
  int64_t expires_at{0};
  bool revoked{false};
};

struct UiDagNode {
  std::string id;
  std::string type;
  std::string title;
  nlohmann::json props;
};

struct ValidatedUiDag {
  bool ok{false};
  std::string error;
  std::string schema_version;
  std::string workspace_id;
  std::string title;
  std::string intent;
  std::string theme{"sovereign-graphite"};
  CapabilityLease capability;
  std::vector<UiDagNode> nodes;
};

inline bool is_valid_hex64(const std::string& s) {
  if (s.size() != 16) return false;
  for (unsigned char c : s) {
    bool hex = (c >= '0' && c <= '9') || (c >= 'a' && c <= 'f') || (c >= 'A' && c <= 'F');
    if (!hex) return false;
  }
  return true;
}

inline ValidatedUiDag validate_ui_dag(const nlohmann::json& doc) {
  ValidatedUiDag out;
  if (!doc.is_object()) {
    out.error = "UI-DAG root must be a JSON object";
    return out;
  }
  out.schema_version = doc.value("schemaVersion", "");
  if (out.schema_version != "sira-jit-ui/1.0") {
    out.error = "Unsupported or missing schemaVersion (expected sira-jit-ui/1.0)";
    return out;
  }
  out.workspace_id = doc.value("workspaceId", "");
  out.title = doc.value("title", "siraOS Intent Workspace");
  out.intent = doc.value("intent", "");
  out.theme = doc.value("theme", "sovereign-graphite");
  if (out.workspace_id.empty() || out.intent.empty()) {
    out.error = "workspaceId and intent are required";
    return out;
  }

  if (!doc.contains("capability") || !doc["capability"].is_object()) {
    out.error = "SiraCore capability lease object is required";
    return out;
  }
  const auto& cap = doc["capability"];
  out.capability.token_hex = cap.value("tokenHex", "");
  out.capability.issued_at = cap.value("issuedAt", int64_t{0});
  out.capability.expires_at = cap.value("expiresAt", int64_t{0});
  if (!is_valid_hex64(out.capability.token_hex)) {
    out.error = "Invalid 64-bit SiraCore capability tokenHex";
    return out;
  }
  const int64_t now = static_cast<int64_t>(std::time(nullptr));
  if (out.capability.expires_at > 0 && out.capability.expires_at < now) {
    out.error = "SiraCore capability lease expired";
    return out;
  }
  if (cap.contains("scopes") && cap["scopes"].is_array()) {
    for (const auto& sc : cap["scopes"]) {
      if (sc.is_string()) out.capability.scopes.push_back(sc.get<std::string>());
    }
  }
  if (out.capability.scopes.empty()) {
    out.error = "At least one scoped read/simulation capability is required";
    return out;
  }

  if (!doc.contains("nodes") || !doc["nodes"].is_array() || doc["nodes"].empty()) {
    out.error = "UI-DAG must contain at least one native widget node";
    return out;
  }
  if (doc["nodes"].size() > 24) {
    out.error = "UI-DAG exceeds maximum 24 atomic primitives";
    return out;
  }

  const auto& allowed = allowed_primitives();
  for (size_t i = 0; i < doc["nodes"].size(); ++i) {
    const auto& n = doc["nodes"][i];
    if (!n.is_object()) {
      out.error = "Invalid non-object UI-DAG node";
      return out;
    }
    UiDagNode node;
    node.id = n.value("id", "node-" + std::to_string(i));
    node.type = n.value("type", "");
    node.title = n.value("title", "");
    node.props = (n.contains("props") && n["props"].is_object()) ? n["props"] : nlohmann::json::object();
    if (!allowed.count(node.type)) {
      out.error = "Rejected unverified UI primitive type: " + node.type;
      return out;
    }
    out.nodes.push_back(std::move(node));
  }

  out.ok = true;
  return out;
}

}  // namespace siraos::jit
