
# Dislu

Plataforma de evaluacion y tutorias








## TODO 
Todavia no prepare los archivos de docker y de node para poner las cosas en produccion.
## Como se corre 

Se necesita node y docker con docker-compose (Busquen como se instala en windows sino pidanme ayuda atte ciro xd)

Se clonan el proyecto de la branch main

Con ssh
```bash
  git clone git@github.com:dislu-utn/dislu-project.git
```
Con http
```bash
  git clone https://github.com/dislu-utn/dislu-project.git
```

Para correrlo en el directorio del proyecto tiran

```bash
  docker compose up --build
```
Y ya esta en el puerto 3000 corre el front, en el 4000 el back y en el 5000 postgress. 
Cuando hagan cambios en los archivos tanto para el back como para el front se reflejan solo sin reiniciar nada.
Para reiniciar y que se cree de cero la base datos corren el reset_db.sh

**Avisen si se les rompe o no funciona algo**

Cuando codeen las llamadas por http al back las ponen como backend *http://backend:4000*
En vez de la ip ponen el nombre del container como aparece en el docker_compose.yml
El .env es solo para desarrollo!


## Workflow (Sujeto a cambios nunca labure de dev)
1. Por cada feature que laburemos hacemos una branch nueva. Cuando este hacemos un pull request a la branch de dev y testeamos que anda localmente.

2. Si anda mergeamos los cambios a la de stagin (pre produccion). Ahi probamos que se pushee todo ok a google cloud. 

3. Si los cambios no rompieron nada y funciona todo ok en stagin, lo mergeamos a main (produccion) y listo la nueva feature.





