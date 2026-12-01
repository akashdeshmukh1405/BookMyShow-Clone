package scratch;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class InspectDB {
    public static void main(String[] args) {
        String url = "jdbc:postgresql://localhost:5432/bookmyshow_clone";
        String user = System.getenv("DB_USERNAME");
        if (user == null || user.isEmpty()) user = "postgres";
        String password = System.getenv("DB_PASSWORD");

        System.out.println("Connecting to PostgreSQL at " + url + " as user: " + user);
        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            System.out.println("\n1. Querying movie_cities for movie_id = 9...");
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT * FROM movie_cities WHERE movie_id = 9")) {
                while (rs.next()) {
                    System.out.println(" - Movie ID: " + rs.getLong("movie_id") + " | City ID: " + rs.getLong("city_id"));
                }
            }

            System.out.println("\n2. Querying shows for movie_id = 9...");
            try (Statement stmt = conn.createStatement();
                 ResultSet rs = stmt.executeQuery("SELECT s.*, scr.name as screen_name, t.name as theatre_name FROM shows s JOIN screens scr ON s.screen_id = scr.id JOIN theatres t ON scr.theatre_id = t.id WHERE s.movie_id = 9 ORDER BY s.show_date, s.start_time")) {
                int count = 0;
                while (rs.next()) {
                    count++;
                    System.out.println(" - Show ID: " + rs.getLong("id") + 
                                       " | Date: " + rs.getDate("show_date") + 
                                       " | Time: " + rs.getTime("start_time") + 
                                       " | Screen: " + rs.getString("screen_name") + " (" + rs.getString("theatre_name") + ")" +
                                       " | Price: " + rs.getDouble("price"));
                }
                System.out.println("Total shows found: " + count);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
