
package com.cravedash.restaurant;
import jakarta.persistence.*;

@Entity
public class MenuItem {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    private Long restaurantId;
    private String name;
    private String description;
    private double price;
    private String category;
    private boolean available=true;

    public Long getId(){return id;}
    public void setId(Long id){this.id=id;}

    public Long getRestaurantId(){return restaurantId;}
    public void setRestaurantId(Long v){restaurantId=v;}

    public String getName(){return name;}
    public void setName(String v){name=v;}

    public String getDescription(){return description;}
    public void setDescription(String v){description=v;}

    public double getPrice(){return price;}
    public void setPrice(double v){price=v;}

    public String getCategory(){return category;}
    public void setCategory(String v){category=v;}

    public boolean isAvailable(){return available;}
    public void setAvailable(boolean v){available=v;}
}
