# Class notes map (Notes.pdf, 73 handwritten pages) — internal authoring aid, not published
# Format: page — topic — key content — ⚠️ correction needed

p1  — Setup — pip install notebook; jupyter notebook; pip install scikit-learn
p2  — Outliers: IQR method + box plot — IQR=Q3−Q1; outlier < Q1−1.5·IQR or > Q3+1.5·IQR — ⚠️ written "[Q1 − 1.5 + IQR]" → Q1 − 1.5×IQR
p3  — Standard deviation, bell curve ±1σ..±3σ, outliers beyond 3σ; σ=√variance; z=(x−μ)/σ — ⚠️ variance formula missing Σ: σ²=Σ(xi−μ)²/n (sample: n−1)
p4  — Encoding: one-hot (Dep_Mech/Dep_ECE/Dep_CSE) & label encoding (Mech→1, ECE→2, CSE→3) — ⚠️ label encoding called "best": it imposes a fake order on nominal data; use one-hot for nominal, OrdinalEncoder for ordinal, LabelEncoder only for targets (starts at 0)
p5  — Feature scaling: normalization 0–1 (NN, KNN → MinMaxScaler); standardization mean 0 var 1 (PCA, regression → StandardScaler) — ⚠️ "[-3 to 3]" range is not a bound (only ~99.7% of normal data)
p6  — Data imbalance: biased predictions; table 4×class0, 1×class1 labelled "90%/10%"; over/under-sampling diagrams; SMOTE "python lib" — ⚠️ 4:1 is 80/20; SMOTE is a technique (library = imbalanced-learn); resample TRAIN only after split
p7  — SMOTE = Synthetic Minority Over-sampling Technique (diagram of synthetic points)
p8  — Multicollinearity & VIF: VIF=1/(1−Ri²); VIF=1 none, 1–5 moderate, >5 high; example Age|Dept|Exp|Salary — ⚠️ text says independent var highly correlated "to dep-variable": multicollinearity = independent variables correlated WITH EACH OTHER
p9  — Drop one of highly correlated features (Age & Exp both rise with Salary → keep one)
p10 — Regression: linear y=mx+c; logistic (classification, spam/not spam) y=β0+β1x; β0 intercept, β1 slope — ⚠️ logistic needs sigmoid: p=1/(1+e^−(β0+β1x))
p11 — Linear regression picture (salary vs age), residuals E1..En, optimal line = least error; RSS=ΣRi²
p12 — OLS: square errors to remove negatives ((−1)²=1, (−2)²=4); multiple LR y=β0+β1x1+…+βnxn — (also: squaring penalises large errors & makes the loss differentiable)
p13 — df.corr(); Pearson r in [−1,1]: <0 negative, >0 positive, 0 none — (add: r=0 ≠ no relationship, only no LINEAR one)
p14 — Regression metrics MAE, MSE, RMSE, R²; R²=Σ(ŷ−ȳ)²/Σ(y−ȳ)²; Error example "4250 − 400 = 250" — ⚠️ arithmetic (4250−400=3850; 650−400=250); MSE formula missing Σ; standard R²=1−SS_res/SS_tot (can be negative on test data)
p15 — Bias & variance table (best fit low/low; underfit high bias; overfit high variance); train/test R² 60/58 → underfit, 98/70 → overfit; "gap < 5% is good" — ⚠️ 5% is a rule of thumb, not a law; bias = error from wrong assumptions, variance = sensitivity to training data
p16 — Regularization to avoid overfitting: penalty RSS+λΣ|β| (Lasso), RSS+λΣβ² (Ridge), Elastic Net = both; VIF/corr matrix to drop columns — ⚠️ Lasso = "Least Absolute Shrinkage and Selection Operator" (notes swap the words); λ missing
p17 — Underfit fixes: add data/non-linear models: DT, RF, SVR, Gradient Boosting Regressor; DT diagram; RF = samples → DT1..DT3 → output (ensemble) — ⚠️ RF uses bootstrap samples (with replacement) + random feature subsets; output = vote/average
p18 — SVM handles non-linearity; "Gradient descent boosting": loss/cost, iterate adjusting m & c via ∂loss/∂m, ∂loss/∂c — ⚠️ gradient DESCENT (optimizer) ≠ gradient BOOSTING (ensemble of trees fitted to residuals)
p19 — faint sketch: logistic vs regression curves
p20 — Logistic: p=e^y/(1+e^y); odds p/(1−p); log-odds ln(p/(1−p))=mx+c; diabetes example "0.20% → having, 1−0.20 = 0.8% → not" — ⚠️ 0.20 = 20%, 0.80 = 80%; +1 unit in x adds m to log-odds (multiplies odds by e^m), not "m times"
p21 — ROC–AUC: TPR (recall) vs FPR=FP/(FP+TN); larger area better — ⚠️ ROC = Receiver Operating Characteristic (not "Operator Curve")
p22 — Decision tree: Gini=1−Σpi², Entropy=−Σpi·log(pi); worked split Sal>40,000 (D0/ND18 pure leaf; D9/ND9 → split Age>30 → pure) — (entropy uses log2)
p23 — Random forest = bagging of DTs; "estimators=5 → how many split"; 100 records → 5 bags × 20 → DT1..5 → Win/Win/Loss/Loss/Win → majority Win; default n_estimators=100, criterion='gini', random_state — ⚠️ n_estimators = number of TREES; bootstrap bags are full-size samples WITH replacement, not disjoint 20-row chunks
p24 — Naive Bayes (spam): Bayes P(A|B)=P(B|A)P(A)/P(B) (posterior, likelihood, prior, evidence); assumes features independent; Gaussian (continuous), Bernoulli (binary), Multinomial (counts) — (independence is CONDITIONAL on the class)
p25 — KNN: lazy learner (no training, distances at predict time); Euclidean (2,4)-(4,3) written √((2−4)²+(1−3)²) ; Manhattan; Minkowski [Σ|xi−yi|^p]^(1/p), p=2 Euclid, p=1 Manhattan — ⚠️ second term should be (4−3)² → √5≈2.24; scale features first
p26 — SVM: margin, support vectors, hyperplane (salary vs age); polynomial kernel curve
p27 — Hyperparameter tuning: Grid search "check all the data points", Random search random values; n_iter=10, cv=5, scoring='accuracy'; 5-fold diagram; best_params_, best_score_ — ⚠️ grid search tries all parameter COMBINATIONS (not data points); best_params_ is an attribute of the fitted search object, not a DataFrame
p28 — Unsupervised types: clustering vs association rules (market basket); clustering algos: K-Means, Hierarchical, GMM, DBSCAN
p29 — K-Means steps (random k centroids → assign to nearest → recompute → repeat until stable); Elbow method on WCSS, bend at 2–3
p30 — Cluster evaluation: Silhouette (high good), a=mean intra distance, b="min(x1..xn)", s=(b−a)/max(a,b); Davies–Bouldin (lower good) — ⚠️ b = mean distance to points of the NEAREST other cluster; silhouette range −1..1
p31 — Hierarchical: agglomerative (bottom-up) vs divisive (top-down), dendrogram; GMM = soft clustering (e.g. gene classification), overlapping probabilities 40/60
p32 — Association rules: transactions T1–T4; Apriori (slow), FP-Growth (faster), ECLAT; support=80/100, confidence=80/90, lift="80/85" — ⚠️ use A∩B (both items) not A∪B; lift = confidence/support(B) = 0.889/0.85 ≈ 1.05 (notes formula wrong)
p33 — Distance metrics: Euclidean, Manhattan, Cosine similarity, Gower (mixed numeric + categorical)
p34 — DBSCAN: eps (max neighbour distance, e.g. 0.3), MinPts (e.g. 5); finds arbitrary-shape clusters + noise — (sklearn: eps, min_samples; core/border/noise points)
p35 — Dimensionality reduction = feature extraction: PCA (linear), t-SNE & UMAP (non-linear); pros fewer features, cons info loss — (note: extraction ≠ selection)
p36 — PCA: directions of max variance; eigenvectors = components, eigenvalues = variance; PCs orthogonal; explained variance PC1 60%, PC2 10%, PC3 5%, PC4 4%, PC5 2% = 81%
p37 — t-SNE: t-distributed Stochastic Neighbor Embedding; preserves local structure (global distances distorted); steps: pairwise similarities → Student-t in low-dim → minimise KL divergence — (visualisation only; no transform for new data)
p38 — UMAP: Uniform Manifold Approximation & Projection; local + more global structure; high-dim graph → low-dim graph → minimise cross-entropy
p39 — Ensembles: bagging (RF, reduces variance), boosting (sequential), stacking; AdaBoost "slow, good with cat var", Gradient Boosting "continuous var", XGBoost (regularisation), CatBoost (Yandex), LightGBM (Microsoft, large data); boosting = stumps + reweight misclassified (3 of 8 wrong) — ⚠️ CatBoost (not AdaBoost) is the one built for categorical features; GB does both classification & regression
p40 — Bagging vs boosting table (parallel/variance/with replacement vs sequential/bias/without replacement); stacking: base learners DT, RF, GB → meta model "AdaBoost classifier" → final prediction — (meta-model is usually a simple model such as LogisticRegression; any model works)
p41 — Title page: DEEP LEARNING [TENSORFLOW]
p42 — Why DL: complex data (image, audio, video, NLP), non-linearity, large data; ANN inspired by biological neurons; perceptron = single neuron (Σ summation + activation); epoch = forward + backward — ⚠️ an epoch is one full pass over the whole training set (many batches)
p43 — Perceptron example: inputs x1, x2, bias b with weights w1, w2, wb (random init); y=mx+c analogy (weight=coefficient); step 1 Σ=x1w1+x2w2+b·wb (linear); step 2 activation for non-linearity
p44 — Activations: linear; sigmoid 1/(1+e^−z) "0 or 1" (binary, cat vs dog); softmax (multiclass) e^zi/Σe^zj; tanh (−1..1, RNNs) (1−e^−2z)/(1+e^−2z); ReLU max(0,z) — ⚠️ sigmoid outputs a probability in (0,1), threshold gives 0/1
p45 — Forward → loss → backward propagation; ΔW = ∂Loss/∂W for every weight; cost: MSE (regression), binary cross-entropy "[categorical]", categorical cross-entropy — ⚠️ BCE is for binary/multi-label targets; CCE for one-hot multiclass (sparse CCE for integer labels)
p46 — Weight update Wnew = Wold − λ·ΔW (learning rate); "1 epoch = forward + backward" (see p42 note)
p47–48 — duplicate scans of p45–46
p49 — Library: import tensorflow as tf; from tensorflow import keras; Keras simplifies TF; "TF v1 no Keras, v2 integrated"; from tensorflow.keras import Sequential; from tensorflow.keras.layers import Dense — (tf.keras existed in late TF1; Keras 3 is now multi-backend: `import keras`)
p50 — MNIST (built into Keras): handwritten digits, supervised; 28×28 grayscale 0 (black) – 255 (white); keras.datasets.mnist.load_data(); x_train.shape (60000, 28, 28) = (images, rows, cols)
p51 — Preprocess X: flatten 28×28 → 784 with reshape(60000, 784)/(10000, 784); astype('float32'); scale /255 → 0–1
p52 — Preprocess y: labels 0–9 → one-hot with tf.keras.utils.to_categorical(y, 10) → [0,…,1,…,0]
p53 — Model design: each layer of perceptrons = Dense; 10 neurons for 10 classes; model1 = Sequential(); model1.add(Dense(10, input_shape=(784,), name='dense', activation='softmax')) — (modern Keras: keras.Input(shape=(784,)) as first layer)
p54 — model1.compile(optimizer='SGD', loss='categorical_crossentropy', metrics=['accuracy'])
p55 — model1.fit(x_train, y_train, batch_size=64, epochs=30, validation_split=0.2); history.history keys accuracy/loss/val_accuracy/val_loss; plot train vs val curves (labelled "test") — (validation ≠ test set)
p56 — Predict a random test image: random.randint; reshape(1, 784); model1.predict → np.argmax → class; plt.imshow(img.reshape(28,28), cmap='gray'); title Act/Pre — ⚠️ y_test is one-hot after to_categorical → actual label needs np.argmax too
p57 — Optimizers: Wnew = Wold − η·∂L/∂W; learning rate = step size; too high (0.9) overshoots minimum, too low (0.001) slow; "global min where loss = 0" — ⚠️ global minimum = lowest achievable loss, rarely exactly 0
p58 — Optimizer types: GD (accurate, slow), SGD (fast, random samples), Adagrad, RMSprop, Adam "= Adagrad + RMSprop"; big steps far from minimum, small near it — ⚠️ Adam = Momentum + RMSprop; Adagrad's problem is a learning rate that decays towards zero (learning stalls), which RMSprop fixes with a moving average
p59 — MLP: inputs → Dense hidden layers H1–H3 with ReLU → output; binary output with sigmoid (cat/dog) — (one sigmoid unit is enough for binary; 2 units → softmax)
p60 — Control overfitting: Dropout "drops lowest-weight / negative neurons by 10–20%"; BatchNorm & L1 (|w|) / L2 (w²) regularization; checkpoints, early stopping, LR scheduler; from tf.keras import layers, regularizers; layers.BatchNormalization() — ⚠️ dropout drops RANDOM neurons each training step (rate 0.2–0.5), only during training; BatchNorm is normalization, not regularization per se
p61 — Callbacks: ReduceLROnPlateau(monitor='val_loss', factor=0.2 "interval", patience=3, verbose=1); EarlyStopping(patience=3, restore_best_weights=True); ModelCheckpoint('best_model.keras', monitor='val_loss', save_best_only=True) — ⚠️ factor = multiplier (new_lr = lr × 0.2), not an interval
p62 — model.fit(..., callbacks=[checkpoint, early_stop, lr_sch])
p63 — CNN for image/object detection; colour image = 3 channels R,G,B (0–255); pipeline Input → [Conv → ReLU → Pooling] → Flatten → MLP → cat/dog
p64 — Convolution: kernel slides over image, element-wise multiply + sum (worked example = 5 ✔); stride 1; 10 kernels → 10 feature maps
p65 — Max pooling 2×2 stride 2 on 4×4 → [[9,7],[8,6]] ✔; reduces dimensions; pooling types avg/max/min — ⚠️ pooling does discard detail (keeps strongest response); avg = mean; also GlobalAveragePooling
p66 — Padding: add zeros around border so corner pixels are covered / size preserved; flow image → conv (5 kernels) → max pool → flatten → MLP; order written Conv → MaxPool → ReLU — (standard order Conv → ReLU → Pool; for max-pool + ReLU the result is identical)
p67 — CIFAR-10 + data augmentation with ImageDataGenerator (rotate, zoom, shift…); from tf.keras.datasets import cifar10 — (ImageDataGenerator is deprecated → Keras preprocessing layers RandomFlip/RandomRotation/RandomZoom)
p68 — build_model(): Sequential; Conv2D(32,(3,3),padding='same',activation='relu',input_shape=(32,32,3)); Conv2D(32,(3,3)); MaxPooling2D((2,2)); Dropout(0.25); Flatten()
p69 — Transfer learning: tensorflow_datasets tf_flowers (with_info, as_supervised); info.features['label'].names; resize to 160×160, /255.0; base_model.trainable=False; include_top=False removes classifier head — (include_top is passed when CREATING the base model; use the model's own preprocess_input, e.g. MobileNetV2 expects −1..1)
p70 — RNN for sequences (stock prices, sentiment); recurrent connections; vanishing/exploding "when adding weights in every perceptron"; fix with LSTM/GRU — ⚠️ caused by repeated multiplication of gradients through time (BPTT); gradient clipping for exploding
p71 — RNN unrolled through time: x_t → h_t → ŷ_t, shared weights U, W, V
p72 — LSTM cell: forget, input, output gates (+ cell state); GRU "reset + output gate"; GRU faster; forget gate z_t=σ(W·[h_{t−1},x_t]) "0 or 1" — ⚠️ GRU gates are RESET and UPDATE (no output gate); gate values are soft (0..1), each gate has its own weights + bias
p73 — h̃_t = tanh(W·[r_t*h_{t−1}, x_t]); h_t = (1−z_t)*h_{t−1} + z_t*h̃_t — ⚠️ these are the GRU equations (written under LSTM)

# ---- Page → guide module map ----
# Part 3: 3.1 ← p2, p3 · 3.2 ← p3 (normal), p24 (Bayes) · 3.3 ← p13 (Pearson), p8 (VIF intro) · 3.4 ← p36 (eigen), p18/p45/p57 (gradients), p25 (distances/norms), p20 (exp/log)
# Part 4: 4.3 ← p2, p3 · 4.4 ← p4 · 4.5 ← p5 · 4.6 ← p6, p7 · 4.7 ← p8, p9, p13, p16 · 4.9 ← p35–p38 · 4.10 ← p6 (resample after split)
# Part 5: 5.1 ← p15, p28 · 5.2 ← p10–p12, p18 · 5.3 ← p14 · 5.4 ← p16 · 5.5 ← p10, p19–p20, p22, p24–p26 · 5.6 ← p21 · 5.7 ← p17, p23, p39, p40 · 5.8 ← p15, p27 · 5.9 ← p28–p31, p33, p34 · 5.10 ← p32
# Part 6: 6.1 ← p41–p44, p59 · 6.2 ← p45, p46 · 6.3 ← p57, p58 · 6.4 ← p49–p56 · 6.6 ← p60–p62 · 6.7 ← p63–p68 · 6.8 ← p69 · 6.9 ← p70–p73
