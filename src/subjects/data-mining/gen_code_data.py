# Builds data-mining/code.js: Colab tutorials (demo notebooks) and fill-in-the-blank exercises.
# Every code cell and every exercise solution is executed here on the real Titanic CSV and its printed output captured.
import io, json, re, os, sys, contextlib, warnings, base64
import pandas as pd, numpy as np
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = "/home/claude/netlify/src/subjects/data-mining"
IMG_DIR = os.path.join(OUT_DIR, "img")
os.makedirs(IMG_DIR, exist_ok=True)
URL = "https://raw.githubusercontent.com/datasciencedojo/datasets/master/titanic.csv"
_orig = pd.read_csv
def _rc(p, *a, **k):
    if p == URL: p = os.path.join(HERE, "data/titanic.csv")
    return _orig(p, *a, **k)
pd.read_csv = _rc
plt.rcParams.update({"figure.dpi": 72})

IMGS = []
def run_cells(cells, tag):
    ns = {}
    out = []
    for i, c in enumerate(cells):
        if "code" not in c: out.append(c); continue
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            exec(c["code"], ns)
        imgs = []
        for k, n in enumerate(plt.get_fignums()):
            f = plt.figure(n); name = f"{tag}-{i}-{k}.png"
            f.savefig(os.path.join(IMG_DIR, name), dpi=60, bbox_inches="tight", facecolor="white")
            imgs.append("img/" + name); IMGS.append(name)
        plt.close("all")
        o = dict(c); o["out"] = buf.getvalue().rstrip("\n"); o["img"] = imgs
        out.append(o)
    return out, ns

LOAD = f'''import pandas as pd
import numpy as np
url = "{URL}"
df = pd.read_csv(url)'''

# ------------------------------------------------------------------ setup
SETUP = {
 "imports": f'''# Run this first in Colab (Runtime > Run all also works)
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import missingno as msno            # if missing: !pip install missingno

from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, MinMaxScaler, RobustScaler, OneHotEncoder, OrdinalEncoder
from sklearn.experimental import enable_iterative_imputer   # must come BEFORE IterativeImputer
from sklearn.impute import SimpleImputer, KNNImputer, IterativeImputer, MissingIndicator
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.neighbors import KNeighborsClassifier
from sklearn.cluster import KMeans
from sklearn.metrics import (accuracy_score, precision_score, recall_score, f1_score,
                             confusion_matrix, classification_report, roc_auc_score,
                             mean_squared_error, mean_absolute_error)

url = "{URL}"
df = pd.read_csv(url)
print(df.shape)''',
}

# ------------------------------------------------------------------ tutorials
T = []
T.append({"id":"t-miss","ch":7,"title":"Find and diagnose missing data (Titanic)","goal":"Profile how much is missing, where, and why: the first step of the slide's 6-step workflow.","cells":[
 {"md":"<b>Load the data.</b> The slides' Titanic lab reads the CSV straight from GitHub, so it works in Colab with no upload."},
 {"code":LOAD+"\nprint(df.shape)\nprint(df.head(3))"},
 {"md":"<b>Count missing values per column.</b> <code>isnull()</code> gives True/False for every cell; <code>sum()</code> adds up each column."},
 {"code":"print(df.isnull().sum())"},
 {"md":"<b>Build the slide's summary table</b>: count and percentage, only for columns with gaps."},
 {"code":'''missing = df.isnull().sum()
pct = (missing / len(df)) * 100
summary = pd.DataFrame({
    "Missing": missing,
    "Pct_Missing": pct.round(2)
})
print(summary[summary.Missing > 0])
print("Incomplete rows:", df.isnull().any(axis=1).sum())'''},
 {"md":"<b>What would listwise deletion cost?</b> <code>dropna()</code> removes every row with any gap."},
 {"code":'''print("Rows before:", len(df))
print("Rows after dropna():", len(df.dropna()))
print("Rows after dropping only rows with missing Age:", len(df.dropna(subset=["Age"])))'''},
 {"md":"<b>See the pattern.</b> In the missingno matrix each row is a passenger and white marks a gap. In the bar chart each bar is a non-null count."},
 {"code":'''import missingno as msno
import matplotlib.pyplot as plt
msno.matrix(df, figsize=(10, 4))
plt.show()'''},
 {"code":'''msno.bar(df, figsize=(10, 3))
plt.show()'''},
 {"md":"Cabin is mostly white (77% missing), Age has gaps scattered down the column, and Embarked has only two white flecks. Put each plot in its own cell (or call <code>plt.show()</code> after each), otherwise the second plot can draw over the first."},
 {"md":"<b>Test the mechanism.</b> If Age is MAR, its missing rate should change with something we can see, such as passenger class."},
 {"code":'''print(df.groupby("Pclass")["Age"].apply(lambda s: s.isnull().mean()).round(3))
print(df.groupby("Pclass")["Cabin"].apply(lambda s: s.isnull().mean()).round(3))'''},
 {"md":"<b>Read the result.</b> Age is missing far more often in 3rd class, so it depends on an observed column: <b>MAR</b>. Cabin is missing for 91–98% of 2nd- and 3rd-class passengers but only 19% of 1st class; the slide treats it as <b>MNAR</b> (systematically unrecorded) and, at 77%, a candidate to drop or turn into a flag. Embarked has 2 gaps: <b>MCAR</b>, fill with the mode."}]})

T.append({"id":"t-imp","ch":7,"title":"Impute: mean, median, mode, KNN, MICE, flags","goal":"Fill gaps with each method on the slides, then measure which reconstructs Age best (RMSE, MAE, NRMSE).","cells":[
 {"code":LOAD+"\nfrom sklearn.impute import SimpleImputer\nprint(df[['Age','Embarked','Cabin']].isnull().sum())"},
 {"md":"<b>SimpleImputer.</b> Median for a numeric column (robust to skew), most_frequent for a category, constant to label gaps as their own category. <code>fit_transform</code> needs 2D input, so use double brackets."},
 {"code":'''imp_med = SimpleImputer(strategy="median")
df["Age_med"] = imp_med.fit_transform(df[["Age"]]).ravel()
print("Median used:", imp_med.statistics_[0])

imp_mode = SimpleImputer(strategy="most_frequent")
df["Embarked_f"] = imp_mode.fit_transform(df[["Embarked"]]).ravel()
print("Mode used:", imp_mode.statistics_[0])

imp_const = SimpleImputer(strategy="constant", fill_value="Missing")
df["Cabin_f"] = imp_const.fit_transform(df[["Cabin"]]).ravel()
print(df[["Age_med","Embarked_f","Cabin_f"]].isnull().sum())
print("Std of Age before:", round(df["Age"].std(), 2), "after median fill:", round(df["Age_med"].std(), 2))'''},
 {"md":"Notice the standard deviation <b>shrinks</b> after a single-value fill: the slide's \"underestimates variance\" warning, in numbers."},
 {"md":"<b>KNNImputer, the slide's three steps</b>: scale, impute with neighbours, inverse-transform back to years and pounds."},
 {"code":'''from sklearn.impute import KNNImputer
from sklearn.preprocessing import StandardScaler
X = df[["Age", "Fare", "Pclass", "SibSp", "Parch"]]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)                 # 1. scale (NaN is ignored when fitting)
knn = KNNImputer(n_neighbors=5, weights="distance")
X_imp_scaled = knn.fit_transform(X_scaled)          # 2. impute
X_result = scaler.inverse_transform(X_imp_scaled)   # 3. back to original units
X_knn = pd.DataFrame(X_result, columns=X.columns)
print(X_knn["Age"].isnull().sum(), "missing left")
print(X_knn.loc[df["Age"].isnull(), "Age"].head().round(1))'''},
 {"md":"<b>MICE with IterativeImputer.</b> The <code>enable_iterative_imputer</code> import must come first, or Python raises an ImportError."},
 {"code":'''from sklearn.experimental import enable_iterative_imputer
from sklearn.impute import IterativeImputer
from sklearn.ensemble import RandomForestRegressor

mice = IterativeImputer(max_iter=10, random_state=42)          # default estimator: BayesianRidge
X_mice = pd.DataFrame(mice.fit_transform(X), columns=X.columns)

rf_imp = IterativeImputer(estimator=RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42),
                          max_iter=10, initial_strategy="mean", random_state=42)   # MissForest style
X_rf = pd.DataFrame(rf_imp.fit_transform(X), columns=X.columns)
print("MICE   imputed Age mean:", round(X_mice.loc[df["Age"].isnull(), "Age"].mean(), 2))
print("RF     imputed Age mean:", round(X_rf.loc[df["Age"].isnull(), "Age"].mean(), 2))
print("Median imputed Age     :", imp_med.statistics_[0])'''},
 {"md":"<b>Missingness flags</b>, both ways from the slide. Add the flag <i>before</i> imputing, or you lose the information."},
 {"code":'''from sklearn.impute import MissingIndicator
# Method 1: manual pandas flags
for col in ["Age", "Cabin", "Embarked"]:
    if df[col].isnull().any():
        df[f"{col}_missing"] = df[col].isnull().astype(int)
print(df[["Age_missing", "Cabin_missing", "Embarked_missing"]].sum())

# Method 2: scikit-learn
mi = MissingIndicator(features="missing-only")
mask = mi.fit_transform(df[["Age", "Fare", "SibSp"]])
print(mask.shape, "-> one flag column per incomplete feature")'''},
 {"md":"<b>Benchmark like the slide</b>: hide 20% of the <i>known</i> ages, impute, and compare with the truth. Random choices are seeded so results repeat."},
 {"code":'''from sklearn.metrics import mean_squared_error, mean_absolute_error
X_full = X[X["Age"].notnull()].reset_index(drop=True)      # rows where we know the truth
rng = np.random.RandomState(42)
mask = rng.rand(len(X_full)) < 0.20
true = X_full.loc[mask, "Age"].values
X_miss = X_full.copy()
X_miss.loc[mask, "Age"] = np.nan

for name, imp in [("Mean", SimpleImputer()),
                  ("Median", SimpleImputer(strategy="median")),
                  ("KNN", KNNImputer(n_neighbors=5)),
                  ("MICE", IterativeImputer(random_state=42))]:
    pred = imp.fit_transform(X_miss)[mask, 0]              # column 0 is Age
    rmse = np.sqrt(mean_squared_error(true, pred))
    mae = mean_absolute_error(true, pred)
    nrmse = rmse / np.std(true)
    print(f"{name:6s} RMSE: {rmse:.2f} | MAE: {mae:.2f} | NRMSE: {nrmse:.3f}")'''},
 {"md":"Lower is better. Your exact numbers depend on the mask, and the slide's figures (13.8, 11.2, 9.7) came from its own masking set-up, so treat the <b>ranking and the method</b> as the lesson. Also note KNN here ran <i>without</i> scaling: try adding a StandardScaler step and compare."}]})

T.append({"id":"t-pipe","ch":7,"title":"Leak-free pipeline, train/test and cross-validation","goal":"Put imputation, scaling and encoding inside one Pipeline so nothing is fitted on test data (slides 5 and 7).","cells":[
 {"code":LOAD+'''
from sklearn.model_selection import train_test_split
num_cols = ["Age", "Fare", "SibSp", "Parch", "Pclass"]
cat_cols = ["Sex", "Embarked"]
X = df[num_cols + cat_cols]
y = df["Survived"]
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42)
print(X_train.shape, X_test.shape)
print("Survival rate train/test:", round(y_train.mean(), 3), round(y_test.mean(), 3))'''},
 {"md":"<code>stratify=y</code> keeps the same survival rate in both parts: stratified sampling from Chapter 5."},
 {"md":"<b>Build the slide's pipeline.</b> Numeric: IterativeImputer → StandardScaler. Categorical: SimpleImputer(most_frequent) → OneHotEncoder. Then the classifier."},
 {"code":'''from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.experimental import enable_iterative_imputer
from sklearn.impute import IterativeImputer, SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.ensemble import RandomForestClassifier

num_pipe = Pipeline([("imp", IterativeImputer(random_state=42)),
                     ("sc", StandardScaler())])
cat_pipe = Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                     ("ohe", OneHotEncoder(handle_unknown="ignore"))])
pre = ColumnTransformer([("num", num_pipe, num_cols),
                         ("cat", cat_pipe, cat_cols)])
model = Pipeline([("pre", pre),
                  ("clf", RandomForestClassifier(n_estimators=200, max_depth=6, random_state=42))])
model.fit(X_train, y_train)            # everything is fitted on the TRAINING split only
print("Test accuracy:", round(model.score(X_test, y_test), 3))'''},
 {"md":"<b>Assess</b> with the Chapter 5 metrics."},
 {"code":'''from sklearn.metrics import confusion_matrix, classification_report, roc_auc_score
y_pred = model.predict(X_test)
y_prob = model.predict_proba(X_test)[:, 1]
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred, digits=3))
print("ROC AUC:", round(roc_auc_score(y_test, y_prob), 3))'''},
 {"md":"The confusion matrix is laid out <code>[[TN, FP], [FN, TP]]</code>, with rows = actual and columns = predicted."},
 {"md":"<b>Cross-validate the whole pipeline</b> (the slide's golden rule: the imputer is re-fitted inside every fold)."},
 {"code":'''from sklearn.model_selection import cross_val_score
from sklearn.impute import KNNImputer
for name, imp in [("Median", SimpleImputer(strategy="median")),
                  ("KNN", KNNImputer(n_neighbors=5)),
                  ("MICE", IterativeImputer(random_state=42))]:
    pipe = Pipeline([("pre", ColumnTransformer([
                        ("num", Pipeline([("imp", imp), ("sc", StandardScaler())]), num_cols),
                        ("cat", cat_pipe, cat_cols)])),
                     ("clf", RandomForestClassifier(n_estimators=200, max_depth=6, random_state=42))])
    scores = cross_val_score(pipe, X, y, cv=5, scoring="roc_auc")
    print(f"{name:6s} AUC: {scores.mean():.3f} +/- {scores.std():.3f}")'''},
 {"md":"<b>Save it</b> so production uses the training parameters: <code>import joblib; joblib.dump(model, \"titanic_pipeline.pkl\")</code>."}]})

T.append({"id":"t-semma","ch":5,"title":"SEMMA in code: sample, explore, modify","goal":"The Sample, Explore and Modify steps on the slides, in pandas and scikit-learn.","cells":[
 {"code":LOAD+'''
sample = df.sample(frac=0.1, random_state=42)      # slide: 10% simple random sample
print(len(sample), "rows; survival rate", round(sample["Survived"].mean(), 3), "vs full", round(df["Survived"].mean(), 3))
strat = df.groupby("Pclass", group_keys=False).sample(frac=0.1, random_state=42)   # stratified by class
print(strat["Pclass"].value_counts().sort_index())'''},
 {"md":"<b>Explore.</b> The slide's tip: always run <code>describe()</code> first. Count shows gaps, min/max show impossible values, mean vs 50% shows skew."},
 {"code":'''print(df[["Age", "Fare", "SibSp"]].describe().round(2))'''},
 {"md":"<b>Outliers by IQR</b> (1.5 × IQR fences) and by Z-score (|Z| &gt; 3)."},
 {"code":'''q1, q3 = df["Fare"].quantile([0.25, 0.75])
iqr = q3 - q1
lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print(f"Q1={q1:.2f} Q3={q3:.2f} IQR={iqr:.2f} fences=({lower:.2f}, {upper:.2f})")
print("IQR outliers:", ((df["Fare"] < lower) | (df["Fare"] > upper)).sum())
z = (df["Fare"] - df["Fare"].mean()) / df["Fare"].std()
print("Z-score outliers (|Z|>3):", (z.abs() > 3).sum())'''},
 {"md":"<b>Correlation</b>: Pearson for linear relationships, Spearman for ranked or skewed data."},
 {"code":'''cols = ["Survived", "Pclass", "Age", "Fare"]
print(df[cols].corr().round(2))
print(df[cols].corr(method="spearman").round(2).loc["Survived"])'''},
 {"md":"<b>Modify: clean</b>, following the slide's five-step workflow."},
 {"code":'''print("Duplicates:", df.duplicated().sum())
df = df.drop_duplicates()
df["Sex"] = df["Sex"].str.strip().str.lower()
df["Pclass"] = df["Pclass"].astype("category")
print(df.dtypes[["Sex", "Pclass", "Age"]])'''},
 {"md":"<b>Modify: encode.</b> One-hot with <code>drop_first=True</code> for nominal columns; OrdinalEncoder when the order is real."},
 {"code":'''from sklearn.preprocessing import OrdinalEncoder
dummies = pd.get_dummies(df[["Sex", "Embarked"]], drop_first=True)
print(dummies.head(3))
df["FareBand"] = pd.cut(df["Fare"], bins=[-1, 10, 50, 600], labels=["low", "mid", "high"]).astype(str)   # binning
oe = OrdinalEncoder(categories=[["low", "mid", "high"]])     # real order: low < mid < high
df["FareBand_code"] = oe.fit_transform(df[["FareBand"]])
print(df[["FareBand", "FareBand_code"]].drop_duplicates().sort_values("FareBand_code"))'''},
 {"md":"<b>Modify: scale.</b> Fare is heavily skewed, so compare the three scalers."},
 {"code":'''from sklearn.preprocessing import MinMaxScaler, StandardScaler, RobustScaler
f = df[["Fare"]]
out = pd.DataFrame({
    "minmax": MinMaxScaler().fit_transform(f).ravel(),
    "zscore": StandardScaler().fit_transform(f).ravel(),
    "robust": RobustScaler().fit_transform(f).ravel()})
print(out.describe().loc[["min", "50%", "max"]].round(2))'''},
 {"md":"Min-max squeezes most fares near 0 because of one huge fare (512); robust scaling uses the median and IQR, so ordinary fares keep their spread."}]})

T.append({"id":"t-model","ch":5,"title":"Model and assess: tree, metrics, threshold, CV","goal":"Train a model, read its confusion matrix, change the threshold, and cross-validate.","cells":[
 {"code":LOAD+'''
from sklearn.model_selection import train_test_split
df["Sex_m"] = (df["Sex"] == "male").astype(int)
df["Age"] = df["Age"].fillna(df["Age"].median())
X = df[["Pclass", "Sex_m", "Age", "Fare", "SibSp", "Parch"]]
y = df["Survived"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)
print(X_train.shape, X_test.shape)'''},
 {"md":"Filling Age with the median of the <i>whole</i> file before splitting is a small leak; it keeps this demo short. In the exam, do it inside a Pipeline (previous tutorial)."},
 {"md":"<b>A decision tree you can read</b> (max_depth=3), with its rules printed."},
 {"code":'''from sklearn.tree import DecisionTreeClassifier, export_text
tree = DecisionTreeClassifier(max_depth=3, criterion="gini", random_state=42)
tree.fit(X_train, y_train)
print(export_text(tree, feature_names=list(X.columns)))'''},
 {"md":"<b>Metrics by formula and by function</b>: they must agree."},
 {"code":'''from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score, f1_score
y_pred = tree.predict(X_test)
tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()
print("TP", tp, "FP", fp, "FN", fn, "TN", tn)
print("precision formula:", round(tp / (tp + fp), 3), " sklearn:", round(precision_score(y_test, y_pred), 3))
print("recall    formula:", round(tp / (tp + fn), 3), " sklearn:", round(recall_score(y_test, y_pred), 3))
print("accuracy:", round(accuracy_score(y_test, y_pred), 3), " F1:", round(f1_score(y_test, y_pred), 3))'''},
 {"md":"<b>Move the threshold.</b> <code>predict()</code> uses 0.5; lower it to catch more survivors (recall up, precision down)."},
 {"code":'''from sklearn.metrics import roc_auc_score
prob = tree.predict_proba(X_test)[:, 1]
for t in [0.3, 0.5, 0.7]:
    p = (prob >= t).astype(int)
    print(f"threshold {t}: precision {precision_score(y_test, p):.3f}  recall {recall_score(y_test, p):.3f}")
print("ROC AUC:", round(roc_auc_score(y_test, prob), 3))'''},
 {"md":"<b>k-fold cross-validation</b>: stratified, 5 folds; report mean ± SD."},
 {"code":'''from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.ensemble import RandomForestClassifier
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
for name, m in [("Tree d=3", DecisionTreeClassifier(max_depth=3, random_state=42)),
                ("Random forest", RandomForestClassifier(n_estimators=200, random_state=42))]:
    s = cross_val_score(m, X, y, cv=cv, scoring="f1")
    print(f"{name:14s} F1: {s.mean():.3f} +/- {s.std():.3f}")'''}]})

T.append({"id":"t-mine","ch":4,"title":"Mining in code: rules, clusters, neighbours","goal":"Support, confidence and lift in pandas; K-means with the elbow; KNN with and without scaling.","cells":[
 {"md":"<b>Association rules by hand.</b> Turn baskets into a True/False table, then each measure is a column mean."},
 {"code":'''import pandas as pd
import numpy as np
baskets = [["bread","butter","milk"], ["bread","butter"], ["bread","jam"], ["bread","eggs"],
           ["butter","milk"], ["milk","eggs"], ["coffee","milk"], ["eggs","coffee"],
           ["jam","coffee"], ["milk"]]
items = sorted({i for b in baskets for i in b})
onehot = pd.DataFrame([[i in b for i in items] for b in baskets], columns=items)
print(onehot.astype(int))

def rule(a, b):
    sup_ab = (onehot[a] & onehot[b]).mean()
    conf = sup_ab / onehot[a].mean()
    lift = conf / onehot[b].mean()
    return float(round(sup_ab, 3)), float(round(conf, 3)), float(round(lift, 3))
print("bread -> butter (support, confidence, lift):", rule("bread", "butter"))'''},
 {"md":"<b>Every pair at once</b>, sorted by lift. (In Colab you could also use <code>mlxtend</code>'s apriori, but the exam can't assume it is installed.)"},
 {"code":'''from itertools import permutations
rows = [(a, b, *rule(a, b)) for a, b in permutations(items, 2) if (onehot[a] & onehot[b]).any()]
rules = pd.DataFrame(rows, columns=["if", "then", "support", "confidence", "lift"])
print(rules.sort_values(["lift", "support"], ascending=False).head(6).to_string(index=False))'''},
 {"md":"<b>K-means on Titanic</b> (scaled Age and Fare). Inertia (within-cluster SSE) for k = 1…6 gives the elbow."},
 {"code":'''from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
url = "https://raw.githubusercontent.com/datasciencedojo/datasets/master/titanic.csv"
df = pd.read_csv(url).dropna(subset=["Age"])
Xs = StandardScaler().fit_transform(df[["Age", "Fare"]])
for k in range(1, 7):
    print(k, round(KMeans(n_clusters=k, n_init=10, random_state=42).fit(Xs).inertia_, 1))'''},
 {"code":'''km = KMeans(n_clusters=3, n_init=10, random_state=42).fit(Xs)
df["cluster"] = km.labels_
print(df.groupby("cluster")[["Age", "Fare", "Survived"]].mean().round(2))
print(df["cluster"].value_counts().sort_index())'''},
 {"md":"<b>KNN needs scaling.</b> Fare (0–512) swamps Age (0–80) in the distance unless both are scaled."},
 {"code":'''from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
X = df[["Age", "Fare", "Pclass"]]; y = df["Survived"]
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25, stratify=y, random_state=42)
raw = KNeighborsClassifier(n_neighbors=5).fit(Xtr, ytr)
scaled = Pipeline([("sc", StandardScaler()), ("knn", KNeighborsClassifier(n_neighbors=5))]).fit(Xtr, ytr)
print("KNN unscaled accuracy:", round(raw.score(Xte, yte), 3))
print("KNN scaled   accuracy:", round(scaled.score(Xte, yte), 3))'''}]})

T.append({"id":"t-dq","ch":6,"title":"Data quality checks in pandas","goal":"Measure the six dimensions on a small customer table, then fix and quarantine.","cells":[
 {"code":'''import pandas as pd
import numpy as np
cust = pd.DataFrame({
    "id":      [101, 102, 103, 104, 105, 101, 106],
    "name":    ["Aina", "Ben", "Chandra", "Dina", "Eli", "Aina", "Farid"],
    "email":   ["aina@mail.com", "ben@mail", "chan@mail.com", None, "eli@mail.com", "aina@mail.com", "farid@mail.com"],
    "age":     [27, 31, None, 26, 131, 27, 29],
    "state":   ["Selangor", "Penang", "Johor", "Johor", "Kuala Lumpur", "Selangor", "Sel"],
    "updated": pd.to_datetime(["2026-11-01", "2026-10-30", "2026-11-02", "2026-10-28",
                               "2026-10-31", "2026-11-01", "2021-02-14"])})
print(cust)'''},
 {"md":"<b>Completeness, uniqueness, validity.</b>"},
 {"code":'''completeness = (1 - cust.isnull().mean()).round(3)
print("Completeness per column:"); print(completeness)
dup = cust.duplicated(subset=["id"]).sum()
print("Duplicate ids:", dup, f"({dup / len(cust):.1%})")
email_ok = cust["email"].str.match(r"^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$", na=False)
age_ok = cust["age"].between(0, 120)
print("Invalid emails:", cust.loc[~email_ok, "email"].tolist())
print("Ages out of range or missing:", cust.loc[~age_ok, "age"].tolist())'''},
 {"md":"<b>Consistency and timeliness.</b>"},
 {"code":'''valid_states = ["Selangor", "Penang", "Johor", "Kuala Lumpur"]
print("Inconsistent states:", cust.loc[~cust["state"].isin(valid_states), "state"].tolist())
age_days = (pd.Timestamp("2026-11-23") - cust["updated"]).dt.days
print("Stale (> 365 days):", cust.loc[age_days > 365, "id"].tolist())'''},
 {"md":"<b>Fix, then quarantine what can't be fixed</b> (never delete bad rows silently)."},
 {"code":'''clean = cust.drop_duplicates(subset=["id"]).copy()
clean["state"] = clean["state"].replace({"Sel": "Selangor"})
ok = (clean["email"].str.match(r"^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$", na=False)
      & clean["age"].between(0, 120))
rejects = clean[~ok].assign(reason="email or age rule failed")
clean = clean[ok]
print("Loaded:", clean["id"].tolist())
print("Quarantined:", rejects["id"].tolist())'''},
 {"md":"<b>Near-duplicates with Levenshtein distance</b> (dynamic programming, no library needed)."},
 {"code":'''def levenshtein(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1,                # deletion
                           cur[j - 1] + 1,             # insertion
                           prev[j - 1] + (ca != cb)))  # substitution
        prev = cur
    return prev[-1]

for a, b in [("kitten", "sitting"), ("Siti Aminah", "Siti Aminnah"), ("Selangor", "Sel")]:
    d = levenshtein(a, b)
    print(f"{a!r} vs {b!r}: {d}", "-> possible duplicate" if d <= 2 else "")'''}]})

# ------------------------------------------------------------------ exercises
# code uses ⟦answer||alt1||alt2⟧ for blanks; setup runs before (hidden but shown as "given").
E = []
def ex(id, ch, title, task, setup, code, hint, why=""):
    E.append(dict(id=id, ch=ch, title=title, task=task, setup=setup, code=code, hint=hint, why=why))
GIVEN = LOAD
ex("e1",7,"Count the gaps","Print the number of missing values in every column, then the percentage for Age (2 decimals).",GIVEN,
'''missing = df.⟦isnull()||isna()⟧.sum()
print(missing)
print(round(df["Age"].isnull().⟦mean()⟧ * 100, 2))''',"isnull() gives booleans; the mean of booleans is the share that is True.")
ex("e2",7,"Rows lost by listwise deletion","How many rows remain if every row with any missing value is dropped? And if only rows missing Embarked are dropped?",GIVEN,
'''print(len(df.⟦dropna()⟧))
print(len(df.dropna(⟦subset=["Embarked"]||subset=['Embarked']⟧)))''',"dropna() with no arguments drops a row if ANY column is missing.")
ex("e3",7,"Fill Age with the median","Fill Age with its median using SimpleImputer and print the value used.",GIVEN+"\nfrom sklearn.impute import SimpleImputer",
'''imp = SimpleImputer(strategy=⟦"median"||'median'⟧)
df["Age_f"] = imp.⟦fit_transform⟧(df⟦[["Age"]]||[['Age']]⟧).ravel()
print(imp.statistics_[0], df["Age_f"].isnull().sum())''',"SimpleImputer expects a 2D input: df[[\"Age\"]] with double brackets.")
ex("e4",7,"Fill Embarked with the mode","Use the most frequent port for the 2 missing Embarked values.",GIVEN+"\nfrom sklearn.impute import SimpleImputer",
'''imp = SimpleImputer(strategy=⟦"most_frequent"||'most_frequent'⟧)
df["Embarked"] = imp.fit_transform(df[["Embarked"]]).ravel()
print(df["Embarked"].value_counts())''',"Categorical columns use most_frequent (mode) or constant.")
ex("e5",7,"KNN imputation, scaled","Scale, impute with 5 neighbours, then convert back to original units.",GIVEN+'''
from sklearn.impute import KNNImputer
from sklearn.preprocessing import StandardScaler
X = df[["Age", "Fare", "Pclass", "SibSp", "Parch"]]''',
'''scaler = ⟦StandardScaler()⟧
X_scaled = scaler.fit_transform(X)
knn = KNNImputer(⟦n_neighbors=5⟧)
X_imp = scaler.⟦inverse_transform⟧(knn.fit_transform(X_scaled))
print(np.isnan(X_imp).sum(), round(X_imp[:, 0].mean(), 2))''',"The slide's third step returns values to years and pounds.")
ex("e6",7,"MICE with IterativeImputer","Import and run IterativeImputer (10 iterations, random_state=42).",GIVEN+"\nX = df[[\"Age\", \"Fare\", \"Pclass\", \"SibSp\", \"Parch\"]]",
'''from sklearn.experimental import ⟦enable_iterative_imputer⟧
from sklearn.impute import IterativeImputer
mice = IterativeImputer(⟦max_iter=10⟧, random_state=42)
X_mice = mice.fit_transform(X)
print(np.isnan(X_mice).sum(), round(X_mice[:, 0].mean(), 2))''',"IterativeImputer is experimental: the enable_ import must run first.")
ex("e7",7,"Missingness flags","Add a 0/1 flag column for every column that has gaps, then count the flags.",GIVEN,
'''for col in df.columns:
    if df[col].isnull().⟦any()⟧:
        df[f"{col}_missing"] = df[col].isnull().⟦astype(int)⟧
print([c for c in df.columns if c.endswith("_missing")])''',"isnull().any() is True if the column has at least one gap.")
ex("e8",7,"RMSE, MAE, NRMSE","Given true and imputed ages, compute the three metrics from the slide.",'''import numpy as np
from sklearn.metrics import mean_squared_error, mean_absolute_error
true = np.array([22, 38, 26, 35, 54, 2])
imp = np.array([29.7, 29.7, 29.7, 29.7, 29.7, 29.7])''',
'''rmse = np.⟦sqrt⟧(mean_squared_error(true, imp))
mae = ⟦mean_absolute_error⟧(true, imp)
nrmse = rmse / np.⟦std⟧(true)
print(f"RMSE: {rmse:.4f} | MAE: {mae:.4f} | NRMSE: {nrmse:.4f}")''',"NRMSE on the slide = RMSE / np.std(true).")
ex("e9",7,"Interpolate a sensor gap","Fill the gaps in a minute-by-minute temperature series with linear interpolation, and with a forward fill limited to 1 step.",'''import pandas as pd
import numpy as np
ts = pd.Series([4.0, 4.2, np.nan, np.nan, 5.0, 5.1, np.nan, 5.5],
               index=pd.date_range("2026-11-25 14:00", periods=8, freq="min"))''',
'''print(ts.⟦interpolate⟧(method=⟦"linear"||'linear'⟧).round(2).tolist())
print(ts.ffill(⟦limit=1⟧).tolist())''',"A bounded ffill leaves longer gaps unfilled.")
ex("e10",7,"Imputer inside cross-validation","Wrap KNNImputer and a random forest in a Pipeline and get 5-fold ROC AUC.",GIVEN+'''
from sklearn.pipeline import Pipeline
from sklearn.impute import KNNImputer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
X = df[["Age", "Fare", "Pclass", "SibSp", "Parch"]]; y = df["Survived"]''',
'''pipe = ⟦Pipeline⟧([
    ("imp", KNNImputer(n_neighbors=5)),
    ("clf", RandomForestClassifier(random_state=42))])
scores = cross_val_score(pipe, X, y, cv=⟦5⟧, scoring=⟦"roc_auc"||'roc_auc'⟧)
print(f"AUC: {scores.mean():.3f} +/- {scores.std():.3f}")''',"cross_val_score re-fits the whole pipeline (imputer included) on each training fold.")
ex("e11",5,"Random and stratified samples","Take a reproducible 10% random sample, then a 10% sample stratified by Pclass.",GIVEN,
'''s1 = df.⟦sample⟧(frac=0.1, random_state=42)
s2 = df.groupby(⟦"Pclass"||'Pclass'⟧, group_keys=False).sample(frac=⟦0.1⟧, random_state=42)
print(len(s1), s2["Pclass"].value_counts().sort_index().tolist())''',"random_state makes the sample repeatable.")
ex("e12",5,"Stratified train/test split","Split 80/20, keeping the survival rate equal in both parts.",GIVEN+'''
from sklearn.model_selection import train_test_split
X = df[["Pclass", "Fare"]]; y = df["Survived"]''',
'''X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=⟦0.2⟧, ⟦stratify=y⟧, random_state=42)
print(len(X_train), len(X_test), round(y_train.mean(), 3), round(y_test.mean(), 3))''',"stratify=y keeps class proportions.")
ex("e13",5,"IQR outlier fences","Find the IQR fences for Fare and count the outliers.",GIVEN,
'''q1, q3 = df["Fare"].⟦quantile⟧([0.25, 0.75])
iqr = q3 - q1
lower, upper = q1 - ⟦1.5⟧ * iqr, q3 + 1.5 * iqr
print(round(lower, 2), round(upper, 2), ((df["Fare"] < lower) | (df["Fare"] > upper)).sum())''',"Fences: Q1 − 1.5·IQR and Q3 + 1.5·IQR.")
ex("e14",5,"Z-score outliers","Standardise Age by hand and count passengers with |Z| > 3.",GIVEN,
'''z = (df["Age"] - df["Age"].⟦mean()⟧) / df["Age"].⟦std()⟧
print((z.⟦abs()⟧ > 3).sum(), df.loc[z > 3, "Age"].tolist())''',"Z = (X − mean) / SD.")
ex("e15",5,"One-hot encode","One-hot encode Sex and Embarked, dropping the first level of each.",GIVEN,
'''d = pd.⟦get_dummies⟧(df[["Sex", "Embarked"]], ⟦drop_first=True⟧)
print(d.columns.tolist())''',"drop_first avoids the dummy-variable trap.")
ex("e16",5,"Compare scalers","Scale Fare three ways and print each maximum (2 decimals).",GIVEN+'''
from sklearn.preprocessing import MinMaxScaler, StandardScaler, RobustScaler''',
'''for sc in [MinMaxScaler(), StandardScaler(), ⟦RobustScaler()⟧]:
    v = sc.fit_transform(df⟦[["Fare"]]||[['Fare']]⟧)
    print(type(sc).__name__, round(v.max(), 2))''',"Each scaler needs a 2D input.")
ex("e17",5,"Confusion matrix by hand","Unpack the confusion matrix and compute precision and recall with the formulas.",'''import numpy as np
from sklearn.metrics import confusion_matrix
y_true = np.array([1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0])
y_pred = np.array([1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0])''',
'''tn, fp, fn, tp = confusion_matrix(y_true, y_pred).⟦ravel()⟧
precision = tp / (tp + ⟦fp⟧)
recall = tp / (tp + ⟦fn⟧)
f1 = 2 * precision * recall / (precision + recall)
print(tp, fp, fn, tn, round(precision, 3), round(recall, 3), round(f1, 3))''',"ravel() order for binary labels is tn, fp, fn, tp.")
ex("e18",5,"Pipeline with ColumnTransformer","Median-impute and scale numbers, one-hot the categories, then fit a random forest.",GIVEN+'''
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
num_cols = ["Age", "Fare"]; cat_cols = ["Sex", "Embarked"]
X = df[num_cols + cat_cols]; y = df["Survived"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)''',
'''num_pipe = Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", ⟦StandardScaler()⟧)])
cat_pipe = Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                     ("ohe", OneHotEncoder(handle_unknown="ignore"))])
pre = ⟦ColumnTransformer⟧([("num", num_pipe, num_cols), ("cat", cat_pipe, cat_cols)])
model = Pipeline([("pre", pre), ("clf", RandomForestClassifier(max_depth=5, random_state=42))])
model.⟦fit(X_train, y_train)⟧
print(round(model.score(X_test, y_test), 3))''',"Fit on the training split only; score on the test split.")
ex("e19",5,"Stratified 5-fold CV","Cross-validate a depth-3 tree with stratified 5-fold and report mean ± SD accuracy.",GIVEN+'''
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import cross_val_score, StratifiedKFold
df["Sex_m"] = (df["Sex"] == "male").astype(int)
X = df[["Pclass", "Sex_m", "Fare"]]; y = df["Survived"]''',
'''cv = ⟦StratifiedKFold⟧(n_splits=5, shuffle=True, random_state=42)
s = cross_val_score(DecisionTreeClassifier(max_depth=3, random_state=42), X, y, cv=cv, scoring="accuracy")
print(f"{s.⟦mean()⟧:.3f} +/- {s.⟦std()⟧:.3f}")''',"Report the spread, not just the mean.")
ex("e20",4,"Support, confidence, lift","Complete the three measures for the rule bread → butter.",'''import pandas as pd
baskets = [["bread","butter","milk"], ["bread","butter"], ["bread","jam"], ["bread","eggs"],
           ["butter","milk"], ["milk","eggs"], ["coffee","milk"], ["eggs","coffee"], ["jam","coffee"], ["milk"]]
items = sorted({i for b in baskets for i in b})
onehot = pd.DataFrame([[i in b for i in items] for b in baskets], columns=items)''',
'''support = (onehot["bread"] ⟦&⟧ onehot["butter"]).mean()
confidence = support / onehot⟦["bread"]||['bread']⟧.mean()
lift = confidence / onehot["butter"].⟦mean()⟧
print(round(support, 2), round(confidence, 2), round(lift, 2))''',"Lift = confidence ÷ support of the consequent.")
ex("e21",4,"K-means and the elbow","Scale Age and Fare, then print the inertia for k = 1 to 5.",GIVEN+'''
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
Xs = StandardScaler().fit_transform(df.dropna(subset=["Age"])[["Age", "Fare"]])''',
'''for k in range(1, ⟦6⟧):
    km = KMeans(n_clusters=⟦k⟧, n_init=10, random_state=42).fit(Xs)
    print(k, round(km.⟦inertia_⟧, 1))''',"inertia_ is the within-cluster sum of squared distances.")
ex("e22",4,"KNN classifier with scaling","Scale inside a Pipeline, use 5 neighbours, and report test accuracy.",GIVEN+'''
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
d = df.dropna(subset=["Age"])
Xtr, Xte, ytr, yte = train_test_split(d[["Age", "Fare", "Pclass"]], d["Survived"], test_size=0.25, stratify=d["Survived"], random_state=42)''',
'''knn = Pipeline([("sc", StandardScaler()), ("knn", ⟦KNeighborsClassifier⟧(n_neighbors=5))])
knn.fit(Xtr, ytr)
print(round(knn.⟦score⟧(Xte, yte), 3))''',"Scaling stops Fare from dominating the distance.")
ex("e23",6,"Quality checks","Count duplicate ids, invalid emails and out-of-range ages.",'''import pandas as pd
cust = pd.DataFrame({"id": [101, 102, 103, 101, 104],
                     "email": ["a@mail.com", "b@mail", "c@mail.com", "a@mail.com", None],
                     "age": [27, 31, 140, 27, 26]})''',
'''print(cust.⟦duplicated⟧(subset=["id"]).sum())
ok = cust["email"].str.match(r"^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$", na=⟦False⟧)
print((~ok).sum())
print((~cust["age"].⟦between⟧(0, 120)).sum())''',"na=False treats a missing email as invalid.")
ex("e24",6,"Levenshtein distance","Complete the dynamic-programming edit distance.",'',
'''def levenshtein(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca ⟦!=⟧ cb)))
        prev = ⟦cur⟧
    return prev[-1]
print(levenshtein("kitten", "sitting"), levenshtein("Siti Aminah", "Siti Aminnah"))''',"A substitution costs 1 only when the characters differ.")

BL = re.compile(r"⟦(.+?)⟧", re.S)
def solution(code): return BL.sub(lambda m: m.group(1).split("||")[0], code)
def run_ex(e):
    ns = {}
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        if e["setup"]: exec(e["setup"], ns)
        exec(solution(e["code"]), ns)
    plt.close("all")
    return buf.getvalue().rstrip("\n")

tuts = []
for t in T:
    cells, _ = run_cells(t["cells"], t["id"])
    tuts.append({**t, "cells": cells})
exs = []
for e in E:
    e2 = dict(e); e2["out"] = run_ex(e); e2["sol"] = solution(e["code"])
    e2["blanks"] = [m.group(1).split("||") for m in BL.finditer(e["code"])]
    exs.append(e2)
setup_out, _ = run_cells([{"code": SETUP["imports"]}], "setup")
data = {"setup": SETUP["imports"], "setupOut": setup_out[0]["out"], "tutorials": tuts, "exercises": exs, "url": URL}
with open(os.path.join(OUT_DIR, "code-data.js"), "w") as f:
    f.write("/* Generated by gen.py: Colab tutorials and exercises, with outputs captured by running the code on the Titanic CSV. */\nconst CODE=" + json.dumps(data, ensure_ascii=False) + ";\n")
print("tutorials", len(tuts), "cells", sum(len(t["cells"]) for t in tuts), "exercises", len(exs), "images", IMGS)
for t in tuts:
    for c in t["cells"]:
        if "code" in c and not c["out"] and not c["img"]: print("NO OUTPUT", t["id"])
for e in exs:
    if not e["out"]: print("NO OUT", e["id"])
