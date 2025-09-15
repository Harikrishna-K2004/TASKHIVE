package com.api_gateway.api_gateway.controller;


import com.api_gateway.api_gateway.dto.TokenRequestDto;
import com.api_gateway.api_gateway.service.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/token")
public class JwtTokenController {

    @Autowired
    private JwtService jwtService ;

    @PostMapping("/generate")
    public String generateToken(@RequestBody TokenRequestDto dto){
        return jwtService.generateToken(dto);
    }

}
