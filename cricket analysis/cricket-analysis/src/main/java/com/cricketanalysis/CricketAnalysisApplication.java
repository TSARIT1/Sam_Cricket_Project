package com.cricketanalysis;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EntityScan(basePackages = {"entity", "dto", "com.cricketanalysis.entity"})
@EnableJpaRepositories(basePackages = {"repository", "com.cricketanalysis.repository"})
@ComponentScan(basePackages = {"controller", "services", "config"})
public class CricketAnalysisApplication {

    public static void main(String[] args) {
        SpringApplication.run(CricketAnalysisApplication.class, args);
        System.out.println("🚀 Cricket Analysis Application Started Successfully!");
        ;
    }
}