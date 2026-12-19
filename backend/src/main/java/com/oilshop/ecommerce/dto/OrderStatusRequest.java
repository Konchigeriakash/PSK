package com.oilshop.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record OrderStatusRequest(@NotBlank @Size(max = 32) String status) {}
