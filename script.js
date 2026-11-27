// استرجاع رقم الكرت المحفوظ عند فتح الصفحة
window.addEventListener("DOMContentLoaded", () => {
  const savedCard = localStorage.getItem("alyousfi_card");
    const usernameInput = document.getElementById("username");

      if (savedCard && usernameInput) {
          usernameInput.value = savedCard;
            }

              // تحويل الأرقام العربية (٠١٢٣...) إلى إنجليزية (0123...) تلقائيًا أثناء الكتابة
                if (usernameInput) {
                    usernameInput.addEventListener("input", function () {
                          this.value = convertArabicNumbers(this.value).trim();
                              });
                                }
                                });

                                // دالة تحويل الأرقام العربية والهندية إلى أرقام إنجليزية
                                function convertArabicNumbers(str) {
                                  const arabicNums = [/٠/g, /١/g, /٢/g, /٣/g, /٤/g, /٥/g, /٦/g, /٧/g, /٨/g, /٩/g];
                                    for (let i = 0; i < 10; i++) {
                                        str = str.replace(arabicNums[i], i);
                                          }
                                            return str;
                                            }

                                            // معالجة تسجيل الدخول وحفظ الكرت
                                            function handleLogin(event) {
                                              const usernameInput = document.getElementById("username");
                                                const passwordInput = document.getElementById("password");
                                                  const rememberCheck = document.getElementById("rememberCard");

                                                    const cardNumber = convertArabicNumbers(usernameInput.value).trim();
                                                      usernameInput.value = cardNumber;

                                                        // في أغلب شبكات الكروت: كلمة المرور إما فارغة أو مطابقة لرقم الكرت
                                                          // هنا نجعلها فارغة افتراضيًا (ويمكن تغييرها إلى cardNumber إذا ضبطت كروتك كذلك)
                                                            passwordInput.value = "";

                                                              // حفظ أو حذف الكرت من ذاكرة المتصفح
                                                                if (rememberCheck && rememberCheck.checked) {
                                                                    localStorage.setItem("alyousfi_card", cardNumber);
                                                                      } else {
                                                                          localStorage.removeItem("alyousfi_card");
                                                                            }

                                                                              // إذا كان نظام MikroTik يستخدم تشفير CHAP
                                                                                if (typeof hexMD5 === "function" && document.sendin) {
                                                                                    event.preventDefault();
                                                                                        document.sendin.username.value = cardNumber;
                                                                                            // استبدل المتغيرات أدناه عند الرفع الفعلي للميكروتك
                                                                                                document.sendin.password.value = hexMD5('$(chap-id)' + passwordInput.value + '$(chap-challenge)');
                                                                                                    document.sendin.submit();
                                                                                                        return false;
                                                                                                          }

                                                                                                            return true;
                                                                                                            }

                                                                                                            // إظهار وإخفاء قائمة أسعار الباقات
                                                                                                            function togglePackages() {
                                                                                                              const box = document.getElementById("packagesBox");
                                                                                                                if (box.style.display === "none") {
                                                                                                                    box.style.display = "block";
                                                                                                                      } else {
                                                                                                                          box.style.display = "none";
                                                                                                                            }
                                                                                                                            }
                                                                                                                            