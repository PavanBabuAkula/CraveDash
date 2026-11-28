package com.cravedash.order;
import jakarta.persistence.*;
import java.time.LocalDateTime;
@Entity
@Table(name="customer_orders")
public class CustomerOrder {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 private Long restaurantId; private String status; private double totalAmount; private Long paymentId; private LocalDateTime createdAt=LocalDateTime.now();
 public Long getId(){return id;} public Long getRestaurantId(){return restaurantId;} public void setRestaurantId(Long v){restaurantId=v;}
 public String getStatus(){return status;} public void setStatus(String v){status=v;} public double getTotalAmount(){return totalAmount;} public void setTotalAmount(double v){totalAmount=v;}
 public Long getPaymentId(){return paymentId;} public void setPaymentId(Long v){paymentId=v;} public LocalDateTime getCreatedAt(){return createdAt;}
}
