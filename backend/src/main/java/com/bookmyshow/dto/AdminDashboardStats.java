package com.bookmyshow.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminDashboardStats {
    private Long totalUsers;
    private Long totalMovies;
    private Long totalTheatres;
    private Long totalShows;
    private Long totalBookings;
    private Double totalRevenue;
}
