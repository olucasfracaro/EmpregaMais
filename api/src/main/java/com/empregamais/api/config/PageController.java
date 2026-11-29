package com.empregamais.api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import jakarta.servlet.http.HttpServletRequest;

@Controller
public class PageController {

    @Value("${app.frontend-url:https://empregamais-ten.vercel.app}")
    private String frontendUrl;

    public PageController() {}

    @GetMapping("/login")
    public String loginPage(HttpServletRequest request) {
        String base = frontendUrl == null ? "" : frontendUrl.replaceAll("/+$", "");
        String self = request.getScheme() + "://" + request.getHeader("Host");
    
        if (base.isBlank() || base.equalsIgnoreCase(self)) {
            return "redirect:/#login";
        }
        return "redirect:" + base + "/#login";
    }

    @GetMapping("/principal")
    public String principalPage(HttpServletRequest request) {
        String base = frontendUrl == null ? "" : frontendUrl.replaceAll("/+$", "");
        String self = request.getScheme() + "://" + request.getHeader("Host");
    
        if (base.isBlank() || base.equalsIgnoreCase(self)) {
            return "forward:/principal.html";
        }
        return "redirect:" + base + "/principal";
    }

    @GetMapping("/cadastro")
    public String cadastroPage(HttpServletRequest request) {
        String base = frontendUrl == null ? "" : frontendUrl.replaceAll("/+$", "");
        String self = request.getScheme() + "://" + request.getHeader("Host");
    
        if (base.isBlank() || base.equalsIgnoreCase(self)) {
            return "redirect:/#trabalhe";
        }
        return "redirect:" + base + "/#trabalhe";
    }
}
