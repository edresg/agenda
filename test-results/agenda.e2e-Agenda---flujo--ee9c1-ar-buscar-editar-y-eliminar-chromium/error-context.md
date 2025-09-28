# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - heading "Nuevo contacto" [level=1] [ref=e3]
    - navigation [ref=e4]:
      - link "Volver" [ref=e5] [cursor=pointer]:
        - /url: /
  - main [ref=e6]:
    - generic [ref=e7]:
      - generic [ref=e8]:
        - generic [ref=e9]: Nombre
        - textbox "Nombre" [ref=e10]
        - generic [ref=e11]: Mínimo 3 caracteres
      - generic [ref=e12]:
        - generic [ref=e13]: Teléfono
        - textbox "Teléfono" [ref=e14]
        - generic [ref=e15]: Formato válido (puede incluir +, espacios y guiones)
      - generic [ref=e16]:
        - generic [ref=e17]: Correo
        - textbox "Correo" [ref=e18]
        - generic [ref=e19]: Opcional
      - generic [ref=e20]:
        - button "Guardar" [ref=e21]
        - button "Limpiar" [ref=e22]
```