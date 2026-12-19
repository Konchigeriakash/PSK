package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.model.InventoryMovement;
import com.oilshop.ecommerce.model.InventoryMovement.Reason;
import com.oilshop.ecommerce.model.Product;
import com.oilshop.ecommerce.repository.InventoryMovementRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryService {
    private final InventoryMovementRepository movements;

    public InventoryService(InventoryMovementRepository movements) {
        this.movements = movements;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void recordChange(Product product, int before, Reason reason, Long orderId) {
        int after = product.getStockQuantity();
        if (reason == Reason.INITIAL_STOCK || before != after) {
            movements.save(new InventoryMovement(product.getId(), orderId, before, after, reason));
        }
    }

    @Transactional(readOnly = true)
    public Page<InventoryMovement> history(Long productId, int page, int size) {
        return movements.findByProductIdOrderByIdDesc(productId, PageRequest.of(page, size));
    }
}
