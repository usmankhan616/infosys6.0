package com.petcare.app.controller;

import com.petcare.app.dto.PaymentDTO;
import com.stripe.Stripe;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.annotation.PostConstruct;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "http://localhost:3000")
public class PaymentController {

    @Value("${stripe.api.key}")
    private String stripeApiKey;

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeApiKey;
    }

    @PostMapping("/create-checkout-session")
    public ResponseEntity<?> createCheckoutSession(@RequestBody PaymentDTO.CheckoutRequest request) {
        try {
            List<SessionCreateParams.LineItem> lineItems = new ArrayList<>();

            for (PaymentDTO.LineItem item : request.getItems()) {
                lineItems.add(
                    SessionCreateParams.LineItem.builder()
                        .setQuantity(Long.valueOf(item.getQuantity()))
                        .setPriceData(
                            SessionCreateParams.LineItem.PriceData.builder()
                                .setCurrency("inr")
                                .setUnitAmount((long) (item.getPrice() * 100))
                                .setProductData(
                                    SessionCreateParams.LineItem.PriceData.ProductData.builder()
                                        .setName(item.getName())
                                        .setDescription(item.getDescription())
                                        .build()
                                )
                                .build()
                        )
                        .build()
                );
            }

            SessionCreateParams params = SessionCreateParams.builder()
                .setMode(SessionCreateParams.Mode.PAYMENT)
                .setSuccessUrl(request.getSuccessUrl())
                .setCancelUrl(request.getCancelUrl())
                .addAllLineItem(lineItems)
                .build();

            Session session = Session.create(params);

            PaymentDTO.CheckoutResponse response = new PaymentDTO.CheckoutResponse();
            response.setSessionId(session.getId());
            response.setSessionUrl(session.getUrl());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace(); // Log the actual error to the console
            return ResponseEntity.status(500).body("Stripe Error: " + e.getMessage());
        }
    }
}
