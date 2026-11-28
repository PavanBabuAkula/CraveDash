package com.cravedash.order;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;
@FeignClient(name="RESTAURANT-SERVICE")
public interface RestaurantClient {
 @GetMapping("/api/restaurants/menu/item/{itemId}") MenuItemData getItem(@PathVariable("itemId") Long itemId);
 record MenuItemData(Long id,Long restaurantId,String name,String description,double price,String category,boolean available){}
}
