package com.oilshop.ecommerce.repository;

import com.oilshop.ecommerce.model.Order;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    interface DashboardTotals {
        Long getTotalOrders();
        Long getPendingOrdersCount();
        BigDecimal getTotalRevenue();
    }

    @Query(value = """
            SELECT count(*) AS "totalOrders",
                   count(*) FILTER (WHERE status = 'PLACED') AS "pendingOrdersCount",
                   coalesce(sum(total_amount) FILTER (WHERE status <> 'CANCELLED'), 0) AS "totalRevenue"
            FROM orders
            """, nativeQuery = true)
    DashboardTotals findDashboardTotals();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findByIdForUpdate(@Param("id") Long id);

    Optional<Order> findByUserIdAndCheckoutKey(Long userId, String checkoutKey);
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();
}
