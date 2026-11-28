package com.cravedash.payment;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/payments")
public class PaymentController {
 private final PaymentRepository payments;
 public PaymentController(PaymentRepository p){payments=p;}
 public record PaymentRequest(Long orderId,double amount,String method){}
 @PostMapping public ResponseEntity<?> pay(@RequestBody PaymentRequest request){
  if(request.amount()<=0)return ResponseEntity.badRequest().body(Map.of("message","Amount must be greater than zero"));
  Payment p=new Payment();p.setOrderId(request.orderId());p.setAmount(request.amount());p.setMethod(request.method()==null?"DEMO":request.method());p.setStatus("SUCCESS");
  return ResponseEntity.status(201).body(payments.save(p));
 }
 @GetMapping("/{id}") public ResponseEntity<Payment> get(@PathVariable Long id){return payments.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());}
 @GetMapping public List<Payment> all(){return payments.findAll();}
}
