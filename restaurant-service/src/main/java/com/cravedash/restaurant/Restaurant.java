
package com.cravedash.restaurant;
import jakarta.persistence.*;

@Entity
public class Restaurant {
    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String address;

    public Long getId(){return id;}
    public void setId(Long id){this.id=id;}

    public String getName(){return name;}
    public void setName(String v){name=v;}

    public String getAddress(){return address;}
    public void setAddress(String v){address=v;}
}
