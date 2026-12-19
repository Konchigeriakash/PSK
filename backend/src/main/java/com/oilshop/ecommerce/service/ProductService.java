package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.dto.ProductDTO;
import com.oilshop.ecommerce.model.Product;
import com.oilshop.ecommerce.model.InventoryMovement.Reason;
import com.oilshop.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final InventoryService inventoryService;

    @Autowired
    public ProductService(ProductRepository productRepository, InventoryService inventoryService) {
        this.productRepository = productRepository;
        this.inventoryService = inventoryService;
    }

    public Page<ProductDTO> getAllActiveProducts(String category, String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Product> productPage = productRepository.findActiveProducts(category, search, pageable);
        return productPage.map(this::convertToDTO);
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
    }

    public ProductDTO getProductDTOById(Long id) {
        return convertToDTO(getProductById(id));
    }

    @Transactional
    public ProductDTO createProduct(ProductDTO productDTO) {
        validateProduct(productDTO);
        Product product = new Product(
                productDTO.getName(),
                productDTO.getDescription(),
                productDTO.getPricePerUnit(),
                productDTO.getUnit(),
                productDTO.getStockQuantity(),
                productDTO.getImageUrl(),
                productDTO.getCategory(),
                productDTO.getIsActive() != null ? productDTO.getIsActive() : true
        );
        Product saved = productRepository.save(product);
        inventoryService.recordChange(saved, 0, Reason.INITIAL_STOCK, null);
        return convertToDTO(saved);
    }

    @Transactional
    public ProductDTO updateProduct(Long id, ProductDTO productDTO) {
        validateProduct(productDTO);
        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        int before = product.getStockQuantity();
        product.setName(productDTO.getName());
        product.setDescription(productDTO.getDescription());
        product.setPricePerUnit(productDTO.getPricePerUnit());
        product.setUnit(productDTO.getUnit());
        product.setStockQuantity(productDTO.getStockQuantity());
        product.setImageUrl(productDTO.getImageUrl());
        product.setCategory(productDTO.getCategory());
        if (productDTO.getIsActive() != null) {
            product.setIsActive(productDTO.getIsActive());
        }
        Product saved = productRepository.save(product);
        inventoryService.recordChange(saved, before, Reason.ADMIN_ADJUSTMENT, null);
        return convertToDTO(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        // Soft delete/deactivate to preserve order history references
        product.setIsActive(false);
        productRepository.save(product);
    }

    @Transactional
    public ProductDTO updateStock(Long id, int stockQuantity) {
        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        int before = product.getStockQuantity();
        product.setStockQuantity(stockQuantity);
        Product saved = productRepository.save(product);
        inventoryService.recordChange(saved, before, Reason.ADMIN_ADJUSTMENT, null);
        return convertToDTO(saved);
    }

    public ProductDTO convertToDTO(Product product) {
        return new ProductDTO(
                product.getId(),
                product.getName(),
                product.getCategory(),
                product.getDescription(),
                product.getPricePerUnit(),
                product.getUnit(),
                product.getStockQuantity(),
                product.getImageUrl(),
                product.getIsActive(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }

    private void validateProduct(ProductDTO productDTO) {
        if (productDTO == null) {
            throw new IllegalArgumentException("Product details are required");
        }
        if (isBlank(productDTO.getName())) {
            throw new IllegalArgumentException("Product name is required");
        }
        if (isBlank(productDTO.getDescription())) {
            throw new IllegalArgumentException("Product description is required");
        }
        if (productDTO.getPricePerUnit() == null || productDTO.getPricePerUnit().signum() <= 0 || productDTO.getPricePerUnit().stripTrailingZeros().scale() > 2 || productDTO.getPricePerUnit().precision() - productDTO.getPricePerUnit().scale() > 15) {
            throw new IllegalArgumentException("Price per unit must be greater than 0");
        }
        if (isBlank(productDTO.getUnit())) {
            throw new IllegalArgumentException("Product unit is required");
        }
        if (productDTO.getStockQuantity() == null || productDTO.getStockQuantity() < 0) {
            throw new IllegalArgumentException("Stock quantity cannot be negative");
        }
        if (!validImageUrl(productDTO.getImageUrl())) {
            throw new IllegalArgumentException("Product image URL must be a valid HTTP(S) URL");
        }
        if (isBlank(productDTO.getCategory())) {
            throw new IllegalArgumentException("Product category is required");
        }
    }

    private boolean validImageUrl(String value) {
        if (isBlank(value)) return false;
        try {
            URI uri = URI.create(value);
            return ("http".equals(uri.getScheme()) || "https".equals(uri.getScheme()))
                    && uri.getHost() != null && uri.getUserInfo() == null;
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
