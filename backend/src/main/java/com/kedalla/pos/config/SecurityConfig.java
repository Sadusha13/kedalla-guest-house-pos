package com.kedalla.pos.config;

import com.kedalla.pos.security.CustomUserDetailsService;
import com.kedalla.pos.security.JwtAuthenticationFilter;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;

import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;

import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthFilter,
            CustomUserDetailsService userDetailsService) {

        this.jwtAuthFilter = jwtAuthFilter;
        this.userDetailsService = userDetailsService;
    }


    // =========================================================
    // SECURITY FILTER CHAIN
    // =========================================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http

            // CORS
            .cors(cors ->
                cors.configurationSource(
                    corsConfigurationSource()
                )
            )

            // Disable CSRF because we use JWT
            .csrf(AbstractHttpConfigurer::disable)

            // Stateless JWT authentication
            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            // Unauthorized / Forbidden responses
            .exceptionHandling(exceptions -> exceptions

                // 401
                .authenticationEntryPoint(
                    (request, response, authException) -> {

                        response.setContentType(
                            "application/json"
                        );

                        response.setStatus(
                            HttpServletResponse.SC_UNAUTHORIZED
                        );

                        response.getWriter().write(
                            "{\"error\":\"Unauthorized\",\"message\":\"Authentication is required.\"}"
                        );
                    }
                )

                // 403
                .accessDeniedHandler(
                    (request, response, accessDeniedException) -> {

                        response.setContentType(
                            "application/json"
                        );

                        response.setStatus(
                            HttpServletResponse.SC_FORBIDDEN
                        );

                        response.getWriter().write(
                            "{\"error\":\"Forbidden\",\"message\":\"You do not have permission to access this resource.\"}"
                        );
                    }
                )
            )


            // =================================================
            // URL PERMISSIONS
            // =================================================

            .authorizeHttpRequests(auth -> auth


                // -------------------------------------------------
                // PUBLIC
                // -------------------------------------------------

                .requestMatchers(
                    "/api/auth/**",
                    "/api/health",
                    "/error"
                ).permitAll()


                // -------------------------------------------------
                // OWNER ONLY
                // -------------------------------------------------

                // Financial dashboard
                .requestMatchers(
                    "/api/dashboard/financial"
                ).hasRole("OWNER")

                // Reports
                .requestMatchers(
                    "/api/reports/**"
                ).hasRole("OWNER")

                // User management
                .requestMatchers(
                    "/api/users/**"
                ).hasRole("OWNER")

                // System settings
                .requestMatchers(
                    "/api/settings/**"
                ).hasRole("OWNER")


                // -------------------------------------------------
                // ROOM MANAGEMENT
                // -------------------------------------------------

                // OWNER can create rooms
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/rooms"
                ).hasRole("OWNER")

                // OWNER can update room configuration
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/rooms/**"
                ).hasRole("OWNER")

                // OWNER can delete rooms
                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/rooms/**"
                ).hasRole("OWNER")

                // OWNER + STAFF can view rooms
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/rooms/**"
                ).hasAnyRole(
                    "OWNER",
                    "STAFF"
                )

                // OWNER + STAFF can mark room available
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/rooms/*/available"
                ).hasAnyRole(
                    "OWNER",
                    "STAFF"
                )


                // -------------------------------------------------
                // OPERATIONAL DASHBOARD
                // -------------------------------------------------

                .requestMatchers(
                    "/api/dashboard/operational"
                ).hasAnyRole(
                    "OWNER",
                    "STAFF"
                )


                // -------------------------------------------------
                // GUEST MANAGEMENT
                // -------------------------------------------------

                .requestMatchers(
                    "/api/guests/**"
                ).hasAnyRole(
                    "OWNER",
                    "STAFF"
                )


                // -------------------------------------------------
                // BOOKING MANAGEMENT
                // -------------------------------------------------

                .requestMatchers(
                    "/api/bookings/**"
                ).hasAnyRole(
                    "OWNER",
                    "STAFF"
                )


                // -------------------------------------------------
                // BOOKING GUEST MANAGEMENT
                // -------------------------------------------------

                .requestMatchers(
                    "/api/booking-guests/**"
                ).hasAnyRole(
                    "OWNER",
                    "STAFF"
                )


                // -------------------------------------------------
                // EVERYTHING ELSE
                // -------------------------------------------------

                .anyRequest().authenticated()
            )


            // Authentication provider
            .authenticationProvider(
                authenticationProvider()
            )

            // JWT filter
            .addFilterBefore(
                jwtAuthFilter,
                UsernamePasswordAuthenticationFilter.class
            );


        return http.build();
    }


    // =========================================================
    // CORS
    // =========================================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
            new CorsConfiguration();

        configuration.setAllowedOriginPatterns(
            List.of(
                "http://localhost:*",
                "http://127.0.0.1:*",
                "http://192.168.*.*:*",
                "http://10.*.*.*:*",
                "*"
            )
        );

        configuration.setAllowedMethods(
            Arrays.asList(
                "GET",
                "POST",
                "PUT",
                "DELETE",
                "OPTIONS",
                "PATCH"
            )
        );

        configuration.setAllowedHeaders(
            Arrays.asList(
                "Authorization",
                "Content-Type",
                "X-Requested-With",
                "Accept",
                "Origin"
            )
        );

        configuration.setAllowCredentials(true);

        configuration.setMaxAge(3600L);


        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
            "/**",
            configuration
        );

        return source;
    }


    // =========================================================
    // AUTHENTICATION PROVIDER
    // =========================================================

    @Bean
    public AuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider authProvider =
            new DaoAuthenticationProvider(
                userDetailsService
            );

        authProvider.setPasswordEncoder(
            passwordEncoder()
        );

        return authProvider;
    }


    // =========================================================
    // AUTHENTICATION MANAGER
    // =========================================================

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config)
            throws Exception {

        return config.getAuthenticationManager();
    }


    // =========================================================
    // PASSWORD ENCODER
    // =========================================================

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }
}