package com.empregamais.api.config;

import java.time.Duration;
import java.util.Arrays;
import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.cache.Cache;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.client.RestOperations;
import org.springframework.web.client.RestTemplate;

@Configuration
public class SecurityConfig {

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri}")
    private String jwkSetUri;

    private final String[] ROLES = {"admin", "rh", "monitor", "comercial"};

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    HttpMethod.OPTIONS, "/**"
                ).permitAll()
                .requestMatchers(
                    "/",
                    "/health",
                    "/error",
                    "/ico.png",
                    "/index.html",
                    "/login.html",
                    "/principal.html",
                    "/nav.js",
                    "/masks.js",
                    "/apiStatus.js",
                    "/script.js",
                    "/loginUsuario.js",
                    "/auth.js",
                    "/vagas.js",
                    "/gerenciaCandidatos.js",
                    "/comercial.js",
                    "/integracao.js",
                    "/envioOrcamento.js",
                    "/style.css",
                    "/style_principal.css",
                    "/config.js",
                    "/config.local.js",
                    "/login",
                    "/principal",
                    "/cadastro",
                    "/cadastroCandidato.js"
                ).permitAll()
                .requestMatchers(HttpMethod.POST, "/gerenciar/candidatos").permitAll()
                .requestMatchers(HttpMethod.POST, "/comercial/orcamentos/solicitacao").permitAll()
                .requestMatchers(HttpMethod.GET, "/gerenciar/candidatos", "/gerenciar/candidatos/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_RH", "ROLE_MONITOR")
                .requestMatchers(HttpMethod.PATCH, "/gerenciar/candidatos/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_RH")
                .requestMatchers(HttpMethod.PUT, "/gerenciar/candidatos/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_RH")
                .requestMatchers(HttpMethod.DELETE, "/gerenciar/candidatos/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_RH")
                .requestMatchers("/gerenciar/candidatos", "/gerenciar/candidatos/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_RH")
                .requestMatchers("/acompanhar/analises", "/acompanhar/analises/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_MONITOR", "ROLE_RH")
                .requestMatchers("/acompanhar", "/acompanhar/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_MONITOR", "ROLE_RH")
                .requestMatchers("/integracao/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_MONITOR")
                .requestMatchers(
                    "/comercial/solicitantes",
                    "/comercial/solicitantes/**",
                    "/comercial/orcamentos",
                    "/comercial/orcamentos/**"
                ).hasAnyAuthority("ROLE_ADMIN", "ROLE_COMERCIAL")
                .requestMatchers("/comercial", "/comercial/**", "/comerciais/**")
                    .hasAnyAuthority("ROLE_ADMIN", "ROLE_COMERCIAL")
                .requestMatchers(
                    "/swagger-ui.html",
                    "/swagger-ui/**"
                ).authenticated()
                .requestMatchers("/v3/api-docs/**").permitAll()
                .anyRequest().authenticated()
            )
            .formLogin(form -> form.disable())
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt
                    .decoder(jwtDecoder())
                    .jwtAuthenticationConverter(jwtAuthenticationConverter())))
            .httpBasic(Customizer.withDefaults());

        return http.build();
    }

    @Bean
    public JwtDecoder jwtDecoder() {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(10));

        RestOperations restOperations = new RestTemplate(requestFactory);
        Cache jwksCache = new ExpiringCache("supabase-jwks", Duration.ofMinutes(5));

        return NimbusJwtDecoder.withJwkSetUri(jwkSetUri)
            .jwsAlgorithm(SignatureAlgorithm.ES256)
            .restOperations(restOperations)
            .cache(jwksCache)
            .build();
    }

    private JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> {
            var appMetadata = jwt.getClaimAsMap("app_metadata");
            Object role = appMetadata == null ? null : appMetadata.get("role");
            if (!Arrays.asList(ROLES).contains(role)) {
                return List.of();
            }

            if (role.equals("admin")) {
                return List.of(new SimpleGrantedAuthority("ROLE_ADMIN"));
            } else if (role.equals("rh")) {
                return List.of(new SimpleGrantedAuthority("ROLE_RH"));
            } else if (role.equals("monitor")) {
                return List.of(new SimpleGrantedAuthority("ROLE_MONITOR"));
            } else if (role.equals("comercial")) {
                return List.of(new SimpleGrantedAuthority("ROLE_COMERCIAL"));
            }
            return List.of();
        });
        return converter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(Arrays.stream(allowedOrigins.split(","))
            .map(origin -> origin.trim())
            .filter(origin -> !origin.isEmpty())
            .toList());
        configuration.setAllowCredentials(false);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Content-Length", "Content-Type"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
