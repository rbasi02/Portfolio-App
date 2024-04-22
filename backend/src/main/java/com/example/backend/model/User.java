package com.example.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "users")
public class User {

    @Id
    private String id;



    private String name;
    private String email;

    public User(String userId, String name, String email) {
        this.id = userId;
        this.name = name;
        this.email = email;
    }
    public User() {
        super();
    }

    public String getId() {
        return this.id;
    }

    public String getName() {
        return name;
    }

}
