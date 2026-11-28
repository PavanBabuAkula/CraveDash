
package com.cravedash.order;

import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import feign.FeignException;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orders;
    private final RestaurantClient restaurants;
    private final PaymentClient payments;

    public OrderController(OrderRepository o, RestaurantClient r, PaymentClient p) {
        orders = o;
        restaurants = r;
        payments = p;
    }

    public record ItemRequest(Long itemId, int quantity) {}
    public record OrderRequest(Long restaurantId, List<ItemRequest> items) {}

    @PostMapping
    public ResponseEntity<?> place(@RequestBody OrderRequest request) {

        if (request.restaurantId() == null || request.items() == null || request.items().isEmpty()) {
            return ResponseEntity.badRequest().body(
                Map.of("message", "Restaurant and at least one item are required")
            );
        }

        double total = 0;

        try {
            for (ItemRequest line : request.items()) {

                if (line.quantity() <= 0) {
                    return ResponseEntity.badRequest().body(
                        Map.of("message", "Quantity must be positive")
                    );
                }

                RestaurantClient.MenuItemData item = restaurants.getItem(line.itemId());

                if (item == null || !item.available()
                    || !item.restaurantId().equals(request.restaurantId())) {
                    return ResponseEntity.badRequest().body(
                        Map.of("message", "Item unavailable or does not belong to this restaurant")
                    );
                }

                total += item.price() * line.quantity();
            }

        } catch (FeignException e) {
            return ResponseEntity.status(503).body(
                Map.of("message", "Restaurant service unavailable or item not found")
            );
        }

        CustomerOrder order = new CustomerOrder();
        order.setRestaurantId(request.restaurantId());
        order.setTotalAmount(total);
        order.setStatus("PAYMENT_PENDING");
        order = orders.save(order);

        try {
            PaymentClient.PaymentData payment = payments.pay(
                new PaymentClient.PaymentRequest(order.getId(), total, "DEMO")
            );

            order.setPaymentId(payment.id());
            order.setStatus("CONFIRMED");
            orders.save(order);

            return ResponseEntity.status(201).body(order);

        } catch (Exception e) {
            order.setStatus("PAYMENT_FAILED");
            orders.save(order);

            return ResponseEntity.status(502).body(
                Map.of("message", "Payment failed", "orderId", order.getId())
            );
        }
    }

    @GetMapping
    public List<CustomerOrder> all() {
        return orders.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerOrder> track(@PathVariable("id") Long id) {
        return orders.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
        @PathVariable("id") Long id,
        @RequestParam("status") String status
    ) {
        return orders.findById(id).map(o -> {
            o.setStatus(status.toUpperCase());
            return ResponseEntity.ok(orders.save(o));
        }).orElse(ResponseEntity.notFound().build());
    }
}
