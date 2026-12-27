# Krikbuzz Live - System Architecture

## 1. Overview

Krikbuzz Live is a real-time cricket match centre built using Node.js, Express and Socket.IO.

## 2. System Architecture

```text
       User / Cricket Fan
               |
               v
       Web Browser
       (HTML, CSS, JS)
               |
               v
       Express Server
               |
        +------+------+
        |             |
        v             v
    REST APIs      Socket.IO
        |             |
        v             v
   Match State    Live Ball Events
   (In Memory)    (Connected Fans)
