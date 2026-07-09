package com.project.backend.config;

import com.project.backend.model.User;
import com.project.backend.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

@Component
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public OAuth2LoginSuccessHandler(UserRepository userRepository, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;
        OAuth2User oauthUser = oauthToken.getPrincipal();

        String email = "";
        String name = "";
        String picture = "";
        String registrationId = oauthToken.getAuthorizedClientRegistrationId();

        if ("github".equals(registrationId)) {
            email = oauthUser.getAttribute("email");
            if (email == null) {
                // GitHub sometimes hides email, use login as fallback
                email = oauthUser.getAttribute("login") + "@github.com";
            }
            name = oauthUser.getAttribute("name");
            if (name == null) {
                name = oauthUser.getAttribute("login");
            }
            picture = oauthUser.getAttribute("avatar_url");
        } else if ("facebook".equals(registrationId)) {
            email = oauthUser.getAttribute("email");
            if (email == null) {
                // Fallback if email is missing
                email = oauthUser.getAttribute("id") + "@facebook.com";
            }
            name = oauthUser.getAttribute("name");
            
            // Extract Facebook picture from the nested object if available
            picture = "";
            try {
                if (oauthUser.getAttributes().containsKey("picture")) {
                    Map<String, Object> picObj = (Map<String, Object>) oauthUser.getAttribute("picture");
                    if (picObj != null && picObj.containsKey("data")) {
                        Map<String, Object> dataObj = (Map<String, Object>) picObj.get("data");
                        if (dataObj != null && dataObj.containsKey("url")) {
                            picture = (String) dataObj.get("url");
                        }
                    }
                }
            } catch (Exception e) {
                System.err.println("Failed to parse Facebook picture URL: " + e.getMessage());
            }
        }

        final String finalEmail = email;
        final String finalName = name;
        final String finalPicture = picture;

        // Register or find user
        User user = userRepository.findByEmail(finalEmail).orElseGet(() -> {
            User newUser = new User(finalEmail, finalName, finalPicture);
            return userRepository.save(newUser);
        });

        // Update name and picture in case it changed on the provider
        user.setName(finalName);
        user.setPicture(finalPicture);
        userRepository.save(user);

        // Generate JWT
        String jwt = jwtUtil.generateToken(user.getEmail(), user.getRole());

        // Redirect back to React app
        String redirectUrl = "http://localhost:3000/oauth2/redirect?token=" + jwt;
        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }
}
