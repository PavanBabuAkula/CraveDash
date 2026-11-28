package com.cravedash.order;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
@FeignClient(name="PAYMENT-SERVICE")
public interface PaymentClient {
 @PostMapping("/api/payments") PaymentData pay(@RequestBody PaymentRequest request);
 record PaymentRequest(Long orderId,double amount,String method){}
 record PaymentData(Long id,Long orderId,double amount,String status,String method){}
}
