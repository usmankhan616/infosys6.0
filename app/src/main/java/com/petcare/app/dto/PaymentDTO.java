package com.petcare.app.dto;

import lombok.Data;
import java.util.List;

public class PaymentDTO {
    
    @Data
    public static class CheckoutRequest {
        private String type; // "APPOINTMENT" or "ORDER"
        private Long referenceId; // The ID of the Appointment or Order
        private String successUrl;
        private String cancelUrl;
        private List<LineItem> items;
    }

    @Data
    public static class LineItem {
        private String name;
        private String description;
        private Double price;
        private Integer quantity;
    }

    @Data
    public static class CheckoutResponse {
        private String sessionId;
        private String sessionUrl;
    }
}
