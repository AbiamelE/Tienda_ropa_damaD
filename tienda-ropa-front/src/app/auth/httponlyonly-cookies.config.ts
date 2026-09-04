/**
 * Configuración para HttpOnly Cookies (Backend)
 * 
 * Este archivo documenta la configuración necesaria en el BACKEND
 * para soportar HttpOnly cookies en lugar de localStorage.
 * 
 * IMPORTANTE: Las siguientes implementaciones deben hacerse en el backend
 */

/*
=============================================================================
1. RESPUESTA DE LOGIN (Backend Spring Boot / Node.js / etc)
=============================================================================

El backend debe retornar el token en una cookie HttpOnly:

Ejemplo en Spring Boot:
```
@PostMapping("/api/auth/login")
public ResponseEntity<?> login(@RequestBody LoginRequest req, HttpServletResponse response) {
  // Validar credenciales
  String token = generateJWT(user);
  
  // Configurar cookie HttpOnly
  Cookie tokenCookie = new Cookie("Authorization", "Bearer " + token);
  tokenCookie.setHttpOnly(true);           // No accesible desde JavaScript
  tokenCookie.setSecure(true);             // Solo HTTPS en producción
  tokenCookie.setPath("/");
  tokenCookie.setMaxAge(900);              // 15 minutos
  tokenCookie.setSameSite("Strict");       // CSRF protection
  
  response.addCookie(tokenCookie);
  
  return ResponseEntity.ok(new LoginResponse(user));
}
```

Ejemplo en Node.js Express:
```
app.post('/api/auth/login', (req, res) => {
  const token = generateJWT(user);
  
  res.cookie('Authorization', `Bearer ${token}`, {
    httpOnly: true,      // No accesible desde JS
    secure: true,        // HTTPS only
    sameSite: 'strict',  // CSRF protection
    maxAge: 900 * 1000   // 15 minutos en ms
  });
  
  res.json({ id: user.id, nombre: user.nombre, email: user.email });
});
```

Ejemplo en Laravel:
```
public function login(Request $request)
{
    $token = auth()->attempt($credentials);
    
    return response()->json([
        'id' => auth()->user()->id,
        'nombre' => auth()->user()->nombre,
        'email' => auth()->user()->email
    ])->cookie('Authorization', "Bearer {$token}", 15, '/', null, true, true);
}
```
*/

/*
=============================================================================
2. REFRESH TOKEN ENDPOINT (Backend)
=============================================================================

El backend debe proporcionar un endpoint para refrescar el token:

Ejemplo en Spring Boot:
```
@PostMapping("/api/auth/refresh-token")
public ResponseEntity<?> refreshToken(HttpServletRequest request, HttpServletResponse response) {
  // Obtener token de la cookie
  String token = extractTokenFromCookie(request);
  
  // Validar y refrescar
  String newToken = refreshJWT(token);
  
  // Retornar nueva cookie
  Cookie newCookie = new Cookie("Authorization", "Bearer " + newToken);
  newCookie.setHttpOnly(true);
  newCookie.setSecure(true);
  newCookie.setPath("/");
  newCookie.setMaxAge(900);
  
  response.addCookie(newCookie);
  
  return ResponseEntity.ok(new RefreshResponse(newToken));
}
```
*/

/*
=============================================================================
3. CORS CONFIGURATION (Backend)
=============================================================================

Para que las cookies se envíen automáticamente, configurar CORS:

Ejemplo en Spring Boot:
```
@Configuration
public class CorsConfig {
  @Bean
  public WebMvcConfigurer corsConfigurer() {
    return new WebMvcConfigurer() {
      @Override
      public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
          .allowedOriginPatterns("http://localhost:4200", "https://tudominio.com")
          .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
          .allowedHeaders("*")
          .allowCredentials(true)  // Permitir credenciales (cookies)
          .maxAge(3600);
      }
    };
  }
}
```

Ejemplo en Node.js Express:
```
const cors = require('cors');

app.use(cors({
  origin: ['http://localhost:4200', 'https://tudominio.com'],
  credentials: true  // Permitir cookies
}));
```
*/

/*
=============================================================================
4. HTTP INTERCEPTOR (Frontend Angular) - YA IMPLEMENTADO
=============================================================================

Con HttpOnly cookies, el interceptor se simplifica:

```typescript
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  // Las cookies se envían automáticamente por el navegador
  // NO necesitamos agregar el header Authorization
  // El backend valida la cookie automáticamente
  
  return next(req);
};
```

// El navegador automáticamente incluye:
// Cookie: Authorization=Bearer eyJhbGci...
// en todas las peticiones al mismo dominio
*/

/*
=============================================================================
5. LOGOUT ENDPOINT (Backend)
=============================================================================

El backend debe limpiar la cookie:

Ejemplo en Spring Boot:
```
@PostMapping("/api/auth/logout")
public ResponseEntity<?> logout(HttpServletResponse response) {
  // Limpiar cookie
  Cookie cookie = new Cookie("Authorization", "");
  cookie.setHttpOnly(true);
  cookie.setSecure(true);
  cookie.setPath("/");
  cookie.setMaxAge(0);  // Expira inmediatamente
  
  response.addCookie(cookie);
  
  return ResponseEntity.ok().build();
}
```
*/

/*
=============================================================================
6. VENTAJAS DE HTTPONLYONLY COOKIES
=============================================================================

✅ No accesibles desde JavaScript (XSS protection)
✅ Enviadas automáticamente con cada petición
✅ Soportan SameSite attribute (CSRF protection)
✅ Pueden tener Secure flag (HTTPS only)
✅ Expiran automáticamente en el servidor
✅ No requieren localStorage
*/

/*
=============================================================================
7. CONFIGURACIÓN DEL FRONTEND (Ya hecha)
=============================================================================

El frontend Angular ya está configurado para soportar HttpOnly cookies:

✅ AuthService soporta refresh token
✅ HTTP Interceptor está listo
✅ RefreshTokenService gestiona auto-refresh
✅ Error Interceptor maneja 401/403

Solo falta que el BACKEND implemente las cookies.
*/

export const HTTPONLYONLY_COOKIES_CONFIG = `
CONFIGURACIÓN LISTA PARA HTTPONLYONLY COOKIES

El frontend está 100% listo. Necesita:

1. Backend que retorne token en cookie HttpOnly
2. Endpoint /api/auth/refresh-token
3. Endpoint /api/auth/logout
4. CORS configurado con credentials: true

Una vez el backend esté configurado, solo descomentar
las líneas en el interceptor y listo.
`;
