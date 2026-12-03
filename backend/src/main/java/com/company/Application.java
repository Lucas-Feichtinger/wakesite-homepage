package com.company;

import io.github.cdimascio.dotenv.Dotenv;
import io.micronaut.runtime.Micronaut;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;

import java.util.TimeZone;

@OpenAPIDefinition(info = @Info(title = "wakesite_homepage", version = "1.0"))
public class Application {

    public static void main(String[] args) {
        // Business runs in Vienna: LocalDate/LocalDateTime.now() and JDBC timestamps must not depend on the server TZ.
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Vienna"));
        Dotenv.configure().ignoreIfMissing().systemProperties().load();
        Micronaut.run(Application.class, args);
    }
}