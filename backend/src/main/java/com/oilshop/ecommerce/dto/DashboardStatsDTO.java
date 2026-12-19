package com.oilshop.ecommerce.dto;

import java.math.BigDecimal;

import java.util.List;

public class DashboardStatsDTO {
    private BigDecimal totalRevenue;
    private Long totalOrders;
    private Long pendingOrdersCount;
    private List<ProductDTO> lowStockProducts;
    private List<TopSellingProduct> topSellingProducts;

    public static class TopSellingProduct {
        private String productName;
        private Long quantitySold;

        public TopSellingProduct() {}

        public TopSellingProduct(String productName, Long quantitySold) {
            this.productName = productName;
            this.quantitySold = quantitySold;
        }

        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public Long getQuantitySold() { return quantitySold; }
        public void setQuantitySold(Long quantitySold) { this.quantitySold = quantitySold; }
    }

    public DashboardStatsDTO() {}

    public DashboardStatsDTO(BigDecimal totalRevenue, Long totalOrders, Long pendingOrdersCount, List<ProductDTO> lowStockProducts, List<TopSellingProduct> topSellingProducts) {
        this.totalRevenue = totalRevenue;
        this.totalOrders = totalOrders;
        this.pendingOrdersCount = pendingOrdersCount;
        this.lowStockProducts = lowStockProducts;
        this.topSellingProducts = topSellingProducts;
    }

    // Getters and Setters
    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
    public Long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(Long totalOrders) { this.totalOrders = totalOrders; }
    public Long getPendingOrdersCount() { return pendingOrdersCount; }
    public void setPendingOrdersCount(Long pendingOrdersCount) { this.pendingOrdersCount = pendingOrdersCount; }
    public List<ProductDTO> getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(List<ProductDTO> lowStockProducts) { this.lowStockProducts = lowStockProducts; }
    public List<TopSellingProduct> getTopSellingProducts() { return topSellingProducts; }
    public void setTopSellingProducts(List<TopSellingProduct> topSellingProducts) { this.topSellingProducts = topSellingProducts; }
}
