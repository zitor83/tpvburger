package com.tpvburger.infrastructure.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Pruebas de la API de productos con MockMvc contra la base de datos de docker-compose.
 * Es {@code @Transactional} para que los productos creados se deshagan al terminar cada test.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String tokenOf(String username, String password) throws Exception {
        String response = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(username, password))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(response).get("token").asText();
    }

    private String productJson(BigDecimal price) throws Exception {
        return productJson("Veggie", price);
    }

    private String productJson(String name, BigDecimal price) throws Exception {
        return objectMapper.writeValueAsString(new ProductRequest(
                name, price, "Hamburguesas", "Burger vegetal", "/img/veggie.jpg", true));
    }

    @Test
    void listarConTokenDeCamareroDevuelve200() throws Exception {
        mockMvc.perform(get("/api/products").header("Authorization", "Bearer " + tokenOf("camarero", "camarero123")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").isNotEmpty());
    }

    @Test
    void crearConTokenDeCamareroDevuelve403() throws Exception {
        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + tokenOf("camarero", "camarero123"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productJson(new BigDecimal("9.00"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void crearConTokenDeAdminDevuelve201() throws Exception {
        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + tokenOf("admin", "admin123"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productJson(new BigDecimal("9.00"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.name").value("Veggie"));
    }

    @Test
    void crearConNombreRepetidoDevuelve409() throws Exception {
        // "Cheeseburger" ya existe en data.sql; cambia mayúsculas y añade espacios para comprobar ambas cosas.
        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + tokenOf("admin", "admin123"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productJson("  CHEESEBURGER ", new BigDecimal("9.00"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message", containsString("Ya existe un producto con el nombre")));
    }

    @Test
    void crearSinTokenDevuelve401() throws Exception {
        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productJson(new BigDecimal("9.00"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void obtenerIdInexistenteDevuelve404() throws Exception {
        mockMvc.perform(get("/api/products/no-existe")
                        .header("Authorization", "Bearer " + tokenOf("camarero", "camarero123")))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void crearConPrecioNegativoDevuelve400() throws Exception {
        mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + tokenOf("admin", "admin123"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(productJson(new BigDecimal("-1.00"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message", containsString("price")));
    }
}
