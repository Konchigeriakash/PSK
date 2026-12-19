package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.model.InventoryMovement;
import com.oilshop.ecommerce.model.InventoryMovement.Reason;
import com.oilshop.ecommerce.model.Product;
import com.oilshop.ecommerce.repository.InventoryMovementRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class InventoryServiceTest {
    private final InventoryMovementRepository repository = mock(InventoryMovementRepository.class);
    private final InventoryService service = new InventoryService(repository);

    @Test
    void noOpAdjustmentDoesNotCreateMovement() {
        Product product = productWithStock(8);
        service.recordChange(product, 8, Reason.ADMIN_ADJUSTMENT, null);
        verifyNoInteractions(repository);
    }

    @Test
    void zeroStockInitializationStillCreatesOpeningBalance() {
        service.recordChange(productWithStock(0), 0, Reason.INITIAL_STOCK, null);
        ArgumentCaptor<InventoryMovement> captor = ArgumentCaptor.forClass(InventoryMovement.class);
        verify(repository).save(captor.capture());
        assertEquals(0, captor.getValue().getStockAfter());
        assertEquals(Reason.INITIAL_STOCK, captor.getValue().getReason());
    }

    @Test
    void checkoutMovementPreservesQuantityAndOrderReference() {
        service.recordChange(productWithStock(3), 8, Reason.CHECKOUT, 42L);
        ArgumentCaptor<InventoryMovement> captor = ArgumentCaptor.forClass(InventoryMovement.class);
        verify(repository).save(captor.capture());
        InventoryMovement movement = captor.getValue();
        assertEquals(7L, movement.getProductId());
        assertEquals(42L, movement.getOrderId());
        assertEquals(8, movement.getStockBefore());
        assertEquals(3, movement.getStockAfter());
        assertEquals(Reason.CHECKOUT, movement.getReason());
    }

    private Product productWithStock(int stock) {
        Product product = new Product();
        product.setId(7L);
        product.setStockQuantity(stock);
        return product;
    }
}
