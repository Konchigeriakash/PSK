package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.dto.CartDTO;
import com.oilshop.ecommerce.dto.CartItemDTO;
import com.oilshop.ecommerce.model.CartItem;
import com.oilshop.ecommerce.model.Product;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.CartItemRepository;
import com.oilshop.ecommerce.repository.ProductRepository;
import com.oilshop.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Autowired
    public CartService(CartItemRepository cartItemRepository,
                       ProductRepository productRepository, UserRepository userRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public CartDTO getCartDTO(Long userId) {
        List<CartItem> items = cartItemRepository.findByUserId(userId);
        
        List<CartItemDTO> itemDTOs = items.stream()
                .map(item -> new CartItemDTO(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getProduct().getPricePerUnit(),
                        item.getProduct().getUnit(),
                        item.getProduct().getImageUrl(),
                        item.getQuantity(),
                        item.getProduct().getStockQuantity(),
                        item.getProduct().getCategory()
                ))
                .collect(Collectors.toList());

        BigDecimal total = itemDTOs.stream()
                .map(item -> BigDecimal.valueOf(item.getProductPrice())
                        .multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartDTO(userId, itemDTOs, total.setScale(2, RoundingMode.HALF_UP).doubleValue());
    }

    @Transactional
    public CartDTO addItemToCart(Long userId, Long productId, int quantity) {
        if (quantity <= 0) throw new IllegalArgumentException("Quantity must be positive");
        User user = lockUser(userId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + productId));

        if (!product.getIsActive()) {
            throw new IllegalArgumentException("Product is not active!");
        }

        if (product.getStockQuantity() < quantity) {
            throw new IllegalArgumentException("Requested quantity exceeds available stock (" + product.getStockQuantity() + ")");
        }

        List<CartItem> userItems = cartItemRepository.findByUserId(userId);
        Optional<CartItem> existingItem = userItems.stream()
                .filter(item -> item.getProduct().getId().equals(productId))
                .findFirst();

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            long combinedQuantity = (long) item.getQuantity() + quantity;
            if (combinedQuantity > Integer.MAX_VALUE) {
                throw new IllegalArgumentException("Requested quantity is too large");
            }
            int newQuantity = (int) combinedQuantity;
            if (product.getStockQuantity() < newQuantity) {
                throw new IllegalArgumentException("Total requested quantity exceeds available stock (" + product.getStockQuantity() + ")");
            }
            item.setQuantity(newQuantity);
            cartItemRepository.save(item);
        } else {
            CartItem item = new CartItem(user, product, quantity);
            cartItemRepository.save(item);
        }

        return getCartDTO(userId);
    }

    @Transactional
    public CartDTO updateItemQuantity(Long userId, Long itemId, int quantity) {
        lockUser(userId);
        if (quantity < 0) throw new IllegalArgumentException("Quantity cannot be negative");
        if (quantity == 0) {
            return removeItemFromCart(userId, itemId);
        }

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found with id: " + itemId));

        if (!item.getUser().getId().equals(userId)) {
            throw new SecurityException("Unauthorized access to cart item");
        }

        Product product = item.getProduct();
        if (product.getStockQuantity() < quantity) {
            throw new IllegalArgumentException("Requested quantity exceeds available stock (" + product.getStockQuantity() + ")");
        }

        item.setQuantity(quantity);
        cartItemRepository.save(item);

        return getCartDTO(userId);
    }

    @Transactional
    public CartDTO removeItemFromCart(Long userId, Long itemId) {
        lockUser(userId);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found with id: " + itemId));

        if (!item.getUser().getId().equals(userId)) {
            throw new SecurityException("Unauthorized access to cart item");
        }

        cartItemRepository.delete(item);

        return getCartDTO(userId);
    }

    @Transactional
    public void clearCart(Long userId) {
        lockUser(userId);
        cartItemRepository.deleteByUserId(userId);
    }

    private User lockUser(Long userId) {
        return userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
    }

    public List<CartItem> getCartItemsForUser(Long userId) {
        return cartItemRepository.findByUserId(userId);
    }
}
