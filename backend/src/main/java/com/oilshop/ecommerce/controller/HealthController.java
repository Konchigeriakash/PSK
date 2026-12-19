package com.oilshop.ecommerce.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {
    private final String revision;
    private final boolean demoEnabled;

    public HealthController(@Value("${RENDER_GIT_COMMIT:local}") String revision,
                            @Value("${app.demo.enabled:false}") boolean demoEnabled) {
        this.revision = revision;
        this.demoEnabled = demoEnabled;
    }

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of("status", "ok", "revision", revision, "demoMode", demoEnabled);
    }
}
