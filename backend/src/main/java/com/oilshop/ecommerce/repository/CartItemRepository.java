package com.oilshop.ecommerce.repository;

import com.oilshop.ecommerce.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
    @Query("SELECT DISTINCT c.product.id FROM CartItem c WHERE c.user.id = :userId ORDER BY c.product.id")
    List<Long> findProductIdsByUserId(@Param("userId") Long userId);
    void deleteByUserId(Long userId);
}
