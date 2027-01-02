# 13. Sensoru mērķi

**Pēc 1.0 (Jāņa lēmums 01.01.2027., CONTROL L33).** Arī citu ārējo mērķu integrācija ir pēc 1.0. Uzdevums paliek spēkā; tagad nesākt.

1. Viens Arduino pie datora ar USB; pārlūks lasa caur Web Serial (datora Chrome vai Edge; citur to pasaka).
2. Ziņa: `{"v":1,"type":"hit","eventId":"m1:000042","deviceId":"m1","zone":1,"tMs":153220}`; komandas `aktivizēt`, `izslēgt`, `pārbaude`.
3. `firmware/`: skice, savienojuma shēma, detaļas, protokols.
4. Sensora mērķis rāda trāpījumus un laiku, nevis gredzenu punktus.

Bez plates testē ar imitētu portu un to nosauc PR.
