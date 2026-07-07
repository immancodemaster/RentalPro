@echo off
setlocal enabledelayedexpansion
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.11.10-hotspot
set MAVEN_HOME=C:\ProgramData\chocolatey\lib\maven\apache-maven-3.9.16
set PATH=%MAVEN_HOME%\bin;%JAVA_HOME%\bin;%PATH%
cd /d C:\RentalPro\backend
call mvn clean package -DskipTests -Dmaven.wagon.http.ssl.insecure=true -Dmaven.wagon.http.ssl.allowall=true
if exist target\rentalpro-backend-1.0.0.jar (
    echo Build successful - JAR created
) else (
    echo Build failed - JAR not found
)
endlocal
