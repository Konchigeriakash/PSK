package com.oilshop.ecommerce.repository;

import com.oilshop.ecommerce.model.AuthSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;

public interface AuthSessionRepository extends JpaRepository<AuthSession, String> {
    Optional<AuthSession> findByTokenHashAndExpiresAtAfter(String tokenHash, Instant now);
    boolean existsByIdAndUserIdAndExpiresAtAfter(String id, Long userId, Instant now);
    void deleteByTokenHash(String tokenHash);
    void deleteByIdAndUserId(String id, Long userId);
    void deleteByExpiresAtBefore(Instant now);
}
