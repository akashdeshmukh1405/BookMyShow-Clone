package com.bookmyshow.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "movies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String language;
    
    private String genre;
    
    private Integer duration; // in minutes
    
    @Column(name = "release_date")
    private LocalDate releaseDate;
    
    private Double rating;
    
    @Column(name = "poster_url", length = 1000)
    private String posterUrl;
    
    @Column(name = "trailer_url", length = 1000)
    private String trailerUrl;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MovieStatus status;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "movie_cities",
        joinColumns = @JoinColumn(name = "movie_id"),
        inverseJoinColumns = @JoinColumn(name = "city_id")
    )
    @Builder.Default
    private java.util.List<City> cities = new java.util.ArrayList<>();

    @Column(name = "first_show_time")
    private java.time.LocalTime firstShowTime;

    @Column(name = "last_show_time")
    private java.time.LocalTime lastShowTime;

    @Column(name = "show_interval")
    private Integer showInterval; // in hours

    @Column(name = "default_price")
    private Double defaultPrice;

    @Column(name = "future_days")
    private Integer futureDays; // e.g. 7, 14, 30

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
