package com.cravedash.restaurant;
import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/restaurants")
public class RestaurantController {
 private final RestaurantRepository restaurants; private final MenuItemRepository items;
 public RestaurantController(RestaurantRepository r,MenuItemRepository i){restaurants=r;items=i;}
 @GetMapping public List<Restaurant> all(){return restaurants.findAll();}
 @GetMapping("/{id}") public ResponseEntity<Restaurant> one(@PathVariable("id") Long id){return restaurants.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());}
 @PostMapping public ResponseEntity<Restaurant> create(@RequestBody Restaurant r){r.setId(null);return ResponseEntity.status(201).body(restaurants.save(r));}
 @PutMapping("/{id}") public ResponseEntity<Restaurant> update(@PathVariable("id") Long id,@RequestBody Restaurant data){return restaurants.findById(id).map(r->{r.setName(data.getName());r.setAddress(data.getAddress());return ResponseEntity.ok(restaurants.save(r));}).orElse(ResponseEntity.notFound().build());}
 @DeleteMapping("/{id}") public ResponseEntity<?> delete(@PathVariable("id") Long id){if(!restaurants.existsById(id))return ResponseEntity.notFound().build();restaurants.deleteById(id);return ResponseEntity.noContent().build();}
 @GetMapping("/{id}/menu") public List<MenuItem> menu(@PathVariable("id") Long id){return items.findByRestaurantId(id);}
 @PostMapping("/{id}/menu") public ResponseEntity<?> addItem(@PathVariable("id") Long id,@RequestBody MenuItem item){if(!restaurants.existsById(id))return ResponseEntity.notFound().build();item.setId(null);item.setRestaurantId(id);return ResponseEntity.status(201).body(items.save(item));}
 @PutMapping("/menu/{itemId}/availability") public ResponseEntity<?> availability(@PathVariable("itemId") Long itemId,@RequestParam boolean available){return items.findById(itemId).map(i->{i.setAvailable(available);return ResponseEntity.ok(items.save(i));}).orElse(ResponseEntity.notFound().build());}
 @GetMapping("/menu/item/{itemId}") public ResponseEntity<MenuItem> item(@PathVariable("itemId") Long itemId){return items.findById(itemId).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());}
}
