# SPDX-License-Identifier: Apache-2.0
# Standalone Makefile for SiraEngine™ 2.0 (Clean-Room C++20 Rendering & AI-DOM Core)
# Verifies zero Chromium, Blink, V8, WebKit, or Mozilla Gecko dependencies.

CXX ?= g++
CXXFLAGS ?= -std=c++20 -O2 -Wall -Wextra -Wno-unused-parameter
CORE_PKGS := libcurl sqlite3 pangocairo cairo gdk-pixbuf-2.0 librsvg-2.0
DAEMON_PKGS := $(CORE_PKGS) x11 xext

.PHONY: all clean verify-linkage selftest standards-test

all: siraos-siraengine sira-standards-test

siraos-siraengine: sira_engine_core.cpp sira_net.h sira_dom.h sira_style.h sira_layout.h sira_js.h sira_image.h sira_paint.h
	$(CXX) $(CXXFLAGS) sira_engine_core.cpp -o $@ $$(pkg-config --cflags --libs $(CORE_PKGS)) -lpthread

siraos-siraengine-daemon: sira_engine_daemon.cpp sira_net.h sira_dom.h sira_style.h sira_layout.h sira_js.h sira_image.h sira_paint.h
	$(CXX) $(CXXFLAGS) sira_engine_daemon.cpp -o $@ $$(pkg-config --cflags --libs $(DAEMON_PKGS)) -lpthread

sira-standards-test: sira_standards_test.cpp sira_net.h sira_dom.h sira_style.h sira_layout.h sira_js.h sira_image.h sira_paint.h
	$(CXX) $(CXXFLAGS) sira_standards_test.cpp -o $@ $$(pkg-config --cflags --libs $(CORE_PKGS)) -lpthread

selftest: siraos-siraengine
	./siraos-siraengine --self-test --render-png /tmp/siraengine-selftest.png

standards-test: sira-standards-test
	./sira-standards-test

verify-linkage: siraos-siraengine
	@echo "=== Checking shared library linkage of siraos-siraengine ==="
	@ldd ./siraos-siraengine
	@if ldd ./siraos-siraengine | grep -qiE "cef|chrom|blink|webkit|gecko|xul|v8"; then \
		echo "FAIL: unexpected third-party browser engine linkage detected"; exit 1; \
	else \
		echo "PASS: Verified 0% Chromium/Blink/V8/WebKit/Gecko linkage"; \
	fi

clean:
	rm -f siraos-siraengine siraos-siraengine-daemon sira-standards-test
