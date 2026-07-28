package com.company;

import io.github.cdimascio.dotenv.Dotenv;
import io.micronaut.runtime.Micronaut;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;

@OpenAPIDefinition(info = @Info(title = "wakesite_homepage", version = "1.0"))
public class Application {

    public static void main(String[] args) {
        Dotenv.configure().ignoreIfMissing().systemProperties().load();
        Micronaut.run(Application.class, args);
    }
}