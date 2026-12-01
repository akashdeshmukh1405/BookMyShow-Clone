package com.bookmyshow.config;

import com.bookmyshow.entity.*;
import com.bookmyshow.repository.*;
import com.bookmyshow.service.SeatService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
@Slf4j
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MovieRepository movieRepository;

    @Autowired
    private CityRepository cityRepository;

    @Autowired
    private TheatreRepository theatreRepository;

    @Autowired
    private ScreenRepository screenRepository;

    @Autowired
    private SeatService seatService;

    @Autowired
    private ShowRepository showRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Check if database contains data but no Hindi movies
        if (movieRepository.count() > 0) {
            boolean hasHindiMovies = movieRepository.findAll().stream()
                    .anyMatch(m -> "Hindi".equalsIgnoreCase(m.getLanguage()));
            if (hasHindiMovies) {
                log.info("Database already contains seed data (including Hindi movies). Skipping initialization.");
                return;
            } else {
                log.info("Database contains seed data but no Hindi movies. Appending Hindi movies...");
                seedOnlyHindiMovies();
                return;
            }
        }

        log.info("Starting database seeding for development environment...");

        // 1. Seed Accounts
        log.info("Seeding user accounts...");
        User admin = User.builder()
                .name("Admin User")
                .email("admin@moviebook.com")
                .password(passwordEncoder.encode("admin123"))
                .phone("9876543210")
                .role(Role.ADMIN)
                .build();
        userRepository.save(admin);

        User customer = User.builder()
                .name("John Doe")
                .email("john@mail.com")
                .password(passwordEncoder.encode("user123"))
                .phone("8765432109")
                .role(Role.USER)
                .build();
        userRepository.save(customer);

        // 2. Seed Cities
        log.info("Seeding cities...");
        City mumbai = cityRepository.save(City.builder().name("Mumbai").build());
        City delhi = cityRepository.save(City.builder().name("Delhi").build());
        City bengaluru = cityRepository.save(City.builder().name("Bengaluru").build());

        // 3. Seed Theatres & Screens
        log.info("Seeding theatres and screens...");
        List<Theatre> theatres = new ArrayList<>();
        
        // Mumbai
        Theatre pvrIcon = theatreRepository.save(Theatre.builder()
                .name("PVR ICON Infiniti Mall")
                .address("Link Road, Andheri West")
                .city(mumbai)
                .build());
        Theatre imaxWadala = theatreRepository.save(Theatre.builder()
                .name("IMAX Wadala")
                .address("Bhakti Park, Wadala")
                .city(mumbai)
                .build());
        theatres.add(pvrIcon);
        theatres.add(imaxWadala);

        // Delhi
        Theatre pvrPlaza = theatreRepository.save(Theatre.builder()
                .name("PVR Plaza Connaught Place")
                .address("H-Block, Connaught Circus")
                .city(delhi)
                .build());
        theatres.add(pvrPlaza);

        // Bengaluru
        Theatre pvrForum = theatreRepository.save(Theatre.builder()
                .name("PVR Forum Mall Koramangala")
                .address("Hosur Road, Koramangala")
                .city(bengaluru)
                .build());
        theatres.add(pvrForum);

        // Seed Screens & Seating Layouts
        List<Screen> screens = new ArrayList<>();
        for (Theatre theatre : theatres) {
            // Create 2 screens for each theatre
            Screen screen1 = screenRepository.save(Screen.builder().name("Audi 1").theatre(theatre).build());
            Screen screen2 = screenRepository.save(Screen.builder().name("Audi 2 (Dolby Atmos)").theatre(theatre).build());
            screens.add(screen1);
            screens.add(screen2);

            // Generate full seat layout grids (4 regular rows, 2 premium rows, 1 recliner row; 8 seats per row = 56 seats per screen)
            log.info("Generating seat layouts for {} - Screen 1 & Screen 2...", theatre.getName());
            seatService.bulkCreateSeats(screen1.getId(), 4, 2, 1, 8);
            seatService.bulkCreateSeats(screen2.getId(), 4, 2, 1, 8);
        }

        // 4. Seed Movies
        log.info("Seeding movie list...");
        Movie darkKnight = movieRepository.save(Movie.builder()
                .title("The Dark Knight")
                .description("When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.")
                .language("English")
                .genre("Action, Crime, Drama")
                .duration(152)
                .releaseDate(LocalDate.of(2008, 7, 18))
                .rating(9.0)
                .posterUrl("https://images.unsplash.com/photo-1478720143037-18a30d4a070f?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=EXeTwQWrcwY")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie inception = movieRepository.save(Movie.builder()
                .title("Inception")
                .description("A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project.")
                .language("English")
                .genre("Action, Sci-Fi, Adventure")
                .duration(148)
                .releaseDate(LocalDate.of(2010, 7, 16))
                .rating(8.8)
                .posterUrl("https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=YoHD9XEInc0")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie avatar2 = movieRepository.save(Movie.builder()
                .title("Avatar: The Way of Water")
                .description("Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. Once a familiar threat returns to finish what was previously started, Jake must work with Neytiri and the army of the Na'vi race to protect their home.")
                .language("English")
                .genre("Action, Adventure, Fantasy")
                .duration(192)
                .releaseDate(LocalDate.of(2022, 12, 16))
                .rating(7.6)
                .posterUrl("https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=d9MyW72ELq0")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie spiritedAway = movieRepository.save(Movie.builder()
                .title("Spirited Away")
                .description("During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.")
                .language("Japanese")
                .genre("Animation, Adventure, Family")
                .duration(125)
                .releaseDate(LocalDate.of(2001, 7, 20))
                .rating(8.6)
                .posterUrl("https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=ByXuk9QqQkk")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie dune2 = movieRepository.save(Movie.builder()
                .title("Dune: Part Two")
                .description("Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.")
                .language("English")
                .genre("Action, Sci-Fi, Adventure")
                .duration(166)
                .releaseDate(LocalDate.of(2026, 11, 1))
                .rating(8.9)
                .posterUrl("https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=Way9Dexny3w")
                .status(MovieStatus.UPCOMING)
                .build());

        // Hindi Movies (Fresh Seeding List)
        Movie threeIdiots = movieRepository.save(Movie.builder()
                .title("3 Idiots")
                .description("Two friends are searching for their long lost companion. They revisit their college days and recall the memories of their friend who inspired them to think differently, even as the rest of the world called them idiots.")
                .language("Hindi")
                .genre("Comedy, Drama")
                .duration(170)
                .releaseDate(LocalDate.of(2009, 12, 25))
                .rating(8.4)
                .posterUrl("https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=K0eDb33dmYg")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie sholay = movieRepository.save(Movie.builder()
                .title("Sholay")
                .description("After his family is chopped down by a notorious bandit, a former police officer hires two outlaws to capture him.")
                .language("Hindi")
                .genre("Action, Adventure, Comedy")
                .duration(204)
                .releaseDate(LocalDate.of(1975, 8, 15))
                .rating(8.1)
                .posterUrl("https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=hLhN4Idhr40")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie jawan = movieRepository.save(Movie.builder()
                .title("Jawan")
                .description("A high-octane action thriller which outlines the emotional journey of a man who is set to rectify the wrongs in the society.")
                .language("Hindi")
                .genre("Action, Thriller")
                .duration(169)
                .releaseDate(LocalDate.of(2023, 9, 7))
                .rating(7.0)
                .posterUrl("https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=COv5277IIFo")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        // 5. Seed Shows for Next 5 Days (NOW_SHOWING movies)
        log.info("Scheduling showtimes for movies...");
        LocalDate today = LocalDate.now();

        // Let's create shows for movies on the next 5 days
        for (int i = 0; i < 5; i++) {
            LocalDate showDate = today.plusDays(i);

            // Movie 1: The Dark Knight shows
            showRepository.save(Show.builder().movie(darkKnight).screen(screens.get(2)).showDate(showDate).startTime(LocalTime.of(10, 0)).endTime(LocalTime.of(12, 32)).price(50.0).build());
            showRepository.save(Show.builder().movie(darkKnight).screen(screens.get(2)).showDate(showDate).startTime(LocalTime.of(16, 0)).endTime(LocalTime.of(18, 32)).price(100.0).build());
            showRepository.save(Show.builder().movie(darkKnight).screen(screens.get(2)).showDate(showDate).startTime(LocalTime.of(21, 30)).endTime(LocalTime.of(0, 2)).price(120.0).build());
            showRepository.save(Show.builder().movie(darkKnight).screen(screens.get(6)).showDate(showDate).startTime(LocalTime.of(14, 0)).endTime(LocalTime.of(16, 32)).price(40.0).build());
            showRepository.save(Show.builder().movie(darkKnight).screen(screens.get(6)).showDate(showDate).startTime(LocalTime.of(20, 0)).endTime(LocalTime.of(22, 32)).price(80.0).build());

            // Movie 2: Inception shows
            showRepository.save(Show.builder().movie(inception).screen(screens.get(1)).showDate(showDate).startTime(LocalTime.of(13, 0)).endTime(LocalTime.of(15, 28)).price(60.0).build());
            showRepository.save(Show.builder().movie(inception).screen(screens.get(1)).showDate(showDate).startTime(LocalTime.of(19, 0)).endTime(LocalTime.of(21, 28)).price(110.0).build());
            showRepository.save(Show.builder().movie(inception).screen(screens.get(4)).showDate(showDate).startTime(LocalTime.of(11, 30)).endTime(LocalTime.of(13, 58)).price(50.0).build());
            showRepository.save(Show.builder().movie(inception).screen(screens.get(4)).showDate(showDate).startTime(LocalTime.of(18, 0)).endTime(LocalTime.of(20, 28)).price(90.0).build());

            // Movie 3: Avatar 2 shows
            showRepository.save(Show.builder().movie(avatar2).screen(screens.get(3)).showDate(showDate).startTime(LocalTime.of(12, 0)).endTime(LocalTime.of(15, 12)).price(80.0).build());
            showRepository.save(Show.builder().movie(avatar2).screen(screens.get(3)).showDate(showDate).startTime(LocalTime.of(18, 0)).endTime(LocalTime.of(21, 12)).price(130.0).build());

            // Movie 4: Spirited Away shows
            showRepository.save(Show.builder().movie(spiritedAway).screen(screens.get(5)).showDate(showDate).startTime(LocalTime.of(10, 30)).endTime(LocalTime.of(12, 35)).price(40.0).build());
            showRepository.save(Show.builder().movie(spiritedAway).screen(screens.get(5)).showDate(showDate).startTime(LocalTime.of(15, 30)).endTime(LocalTime.of(17, 35)).price(70.0).build());
            showRepository.save(Show.builder().movie(spiritedAway).screen(screens.get(7)).showDate(showDate).startTime(LocalTime.of(11, 0)).endTime(LocalTime.of(13, 5)).price(50.0).build());
            showRepository.save(Show.builder().movie(spiritedAway).screen(screens.get(7)).showDate(showDate).startTime(LocalTime.of(16, 30)).endTime(LocalTime.of(18, 35)).price(80.0).build());

            // Movie 6: 3 Idiots shows
            showRepository.save(Show.builder().movie(threeIdiots).screen(screens.get(0)).showDate(showDate).startTime(LocalTime.of(12, 0)).endTime(LocalTime.of(14, 50)).price(60.0).build());
            showRepository.save(Show.builder().movie(threeIdiots).screen(screens.get(5)).showDate(showDate).startTime(LocalTime.of(18, 0)).endTime(LocalTime.of(20, 50)).price(90.0).build());

            // Movie 7: Sholay shows
            showRepository.save(Show.builder().movie(sholay).screen(screens.get(1)).showDate(showDate).startTime(LocalTime.of(15, 0)).endTime(LocalTime.of(18, 24)).price(70.0).build());

            // Movie 8: Jawan shows
            showRepository.save(Show.builder().movie(jawan).screen(screens.get(3)).showDate(showDate).startTime(LocalTime.of(20, 0)).endTime(LocalTime.of(22, 49)).price(110.0).build());
        }

        log.info("Database seeding successfully completed.");
    }

    private void seedOnlyHindiMovies() {
        List<Screen> screens = screenRepository.findAll();
        if (screens.isEmpty()) {
            log.warn("Cannot seed Hindi movies. No screens exist in the database.");
            return;
        }

        log.info("Seeding Hindi movies...");
        Movie threeIdiots = movieRepository.save(Movie.builder()
                .title("3 Idiots")
                .description("Two friends are searching for their long lost companion. They revisit their college days and recall the memories of their friend who inspired them to think differently, even as the rest of the world called them idiots.")
                .language("Hindi")
                .genre("Comedy, Drama")
                .duration(170)
                .releaseDate(LocalDate.of(2009, 12, 25))
                .rating(8.4)
                .posterUrl("https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=K0eDb33dmYg")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie sholay = movieRepository.save(Movie.builder()
                .title("Sholay")
                .description("After his family is chopped down by a notorious bandit, a former police officer hires two outlaws to capture him.")
                .language("Hindi")
                .genre("Action, Adventure, Comedy")
                .duration(204)
                .releaseDate(LocalDate.of(1975, 8, 15))
                .rating(8.1)
                .posterUrl("https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=hLhN4Idhr40")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        Movie jawan = movieRepository.save(Movie.builder()
                .title("Jawan")
                .description("A high-octane action thriller which outlines the emotional journey of a man who is set to rectify the wrongs in the society.")
                .language("Hindi")
                .genre("Action, Thriller")
                .duration(169)
                .releaseDate(LocalDate.of(2023, 9, 7))
                .rating(7.0)
                .posterUrl("https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=400&q=80")
                .trailerUrl("https://www.youtube.com/watch?v=COv5277IIFo")
                .status(MovieStatus.NOW_SHOWING)
                .build());

        LocalDate today = LocalDate.now();
        for (int i = 0; i < 5; i++) {
            LocalDate showDate = today.plusDays(i);
            
            // 3 Idiots shows
            if (screens.size() > 0) {
                showRepository.save(Show.builder().movie(threeIdiots).screen(screens.get(0)).showDate(showDate).startTime(LocalTime.of(12, 0)).endTime(LocalTime.of(14, 50)).price(60.0).build());
            }
            if (screens.size() > 5) {
                showRepository.save(Show.builder().movie(threeIdiots).screen(screens.get(5)).showDate(showDate).startTime(LocalTime.of(18, 0)).endTime(LocalTime.of(20, 50)).price(90.0).build());
            }
            
            // Sholay shows
            if (screens.size() > 1) {
                showRepository.save(Show.builder().movie(sholay).screen(screens.get(1)).showDate(showDate).startTime(LocalTime.of(15, 0)).endTime(LocalTime.of(18, 24)).price(70.0).build());
            }
            
            // Jawan shows
            if (screens.size() > 3) {
                showRepository.save(Show.builder().movie(jawan).screen(screens.get(3)).showDate(showDate).startTime(LocalTime.of(20, 0)).endTime(LocalTime.of(22, 49)).price(110.0).build());
            }
        }
        log.info("Hindi movies successfully seeded.");
    }
}
